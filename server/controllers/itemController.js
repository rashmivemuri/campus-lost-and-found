const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { AppError } = require('../utils/asyncHandler');
const { ITEM_STATUSES, text } = require('../middleware/validate');
const { removeUploadedFile } = require('../middleware/upload');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildQuery = (query) => {
    const filter = {};
    const requestedStatus = text(query.status, 20);

    if (ITEM_STATUSES.includes(requestedStatus)) {
        filter.status = requestedStatus;
    } else if (!(requestedStatus && requestedStatus.toLowerCase() === 'all')) {
        filter.status = { $ne: 'Resolved' };
    }

    if (query.q) {
        const pattern = new RegExp(escapeRegex(text(query.q, 100)), 'i');
        filter.$or = [
            { title: pattern },
            { description: pattern },
            { category: pattern },
            { location: pattern }
        ];
    }
    if (query.category) filter.category = text(query.category, 40);
    if (query.location) filter.location = new RegExp(`^${escapeRegex(text(query.location, 100))}$`, 'i');
    if (query.type && ['LOST', 'FOUND'].includes(query.type.toUpperCase())) {
        filter.type = query.type.toUpperCase();
    }
    if (query.owner) filter.owner = query.owner;

    return filter;
};

const buildSort = (sort) => (sort === 'oldest' ? { date: 1, createdAt: 1 } : { date: -1, createdAt: -1 });

const listItems = async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = buildQuery(req.query);

    const [items, total] = await Promise.all([
        Item.find(filter)
            .sort(buildSort(req.query.sort))
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('owner', 'name')
            .lean(),
        Item.countDocuments(filter)
    ]);

    res.json({
        items,
        total,
        page,
        pages: Math.ceil(total / limit),
        sort: req.query.sort === 'oldest' ? 'oldest' : 'newest'
    });
};

const recentItems = async (req, res) => {
    const filter = { status: { $ne: 'Resolved' } };
    const type = text(req.query.type, 10).toUpperCase();
    if (['LOST', 'FOUND'].includes(type)) filter.type = type;

    const items = await Item.find(filter)
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('owner', 'name')
        .lean();
    res.json({ items });
};

const getItem = async (req, res) => {
    const item = await Item.findById(req.params.id).populate('owner', 'name').lean();
    if (!item) throw new AppError('Item not found.', 404);
    res.json({ item });
};

const getMine = async (req, res) => {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate('owner', 'name').lean();
    res.json({ items });
};

const imagePath = (body, file) => {
    if (file) return `/uploads/${file.filename}`;
    const candidate = text(body.image, 300);
    return candidate.startsWith('/uploads/') || candidate.startsWith('/assets/') ? candidate : '';
};

const createItem = async (req, res) => {
    const values = req.clean;

    const item = await Item.create({
        ...values,
        date: new Date(values.date),
        image: imagePath(req.body, req.file),
        owner: req.user._id
    });

    res.status(201).json({ message: 'Report published successfully.', item });
};

const findOwnedItem = async (id, user) => {
    const item = await Item.findById(id);
    if (!item) throw new AppError('Item not found.', 404);
    if (item.owner.toString() !== user._id.toString() && user.role !== 'admin') {
        throw new AppError('You are not allowed to modify this listing.', 403);
    }
    return item;
};

const updateItem = async (req, res) => {
    const values = req.clean;
    const item = await findOwnedItem(req.params.id, req.user);

    const nextImage = imagePath(req.body, req.file);
    if (req.file && item.image !== nextImage) removeUploadedFile(item.image);

    item.title = values.title;
    item.category = values.category;
    item.description = values.description;
    item.type = values.type;
    item.location = values.location;
    item.date = new Date(values.date);
    if (nextImage) item.image = nextImage;
    await item.save();

    res.json({ message: 'Listing updated successfully.', item });
};

const deleteItem = async (req, res) => {
    const item = await findOwnedItem(req.params.id, req.user);
    removeUploadedFile(item.image);
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ message: 'Listing deleted successfully.' });
};

const updateStatus = async (req, res) => {
    const status = text(req.body.status, 20);
    if (!ITEM_STATUSES.includes(status)) throw new AppError('Invalid item status.', 400);

    const item = await findOwnedItem(req.params.id, req.user);
    item.status = status;
    await item.save();

    res.json({ message: `Item status updated to ${status}.`, item });
};

module.exports = {
    listItems,
    recentItems,
    getItem,
    getMine,
    createItem,
    updateItem,
    deleteItem,
    updateStatus,
    buildQuery,
    buildSort
};
