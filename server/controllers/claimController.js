const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { AppError } = require('../utils/asyncHandler');
const { CLAIM_STATUSES, text } = require('../middleware/validate');

const claimQuery = () => Claim.find()
    .populate({ path: 'item', select: 'title type category location date image status' })
    .populate('claimant', 'name')
    .populate('owner', 'name')
    .sort({ createdAt: -1 });

const createClaim = async (req, res) => {
    const { itemId, message, details } = req.clean;

    const item = await Item.findById(itemId);
    if (!item) throw new AppError('Item not found.', 404);
    if (item.owner.toString() === req.user._id.toString()) {
        throw new AppError('You cannot claim your own listing.', 400);
    }
    if (item.status === 'Resolved') throw new AppError('This listing has already been resolved.', 400);

    const existing = await Claim.findOne({
        item: item._id,
        claimant: req.user._id,
        status: { $in: ['Pending', 'Approved'] }
    });
    if (existing) throw new AppError('You already have an active claim on this item.', 409);

    const claim = await Claim.create({
        item: item._id,
        claimant: req.user._id,
        owner: item.owner,
        message,
        details,
        status: 'Pending'
    });

    res.status(201).json({ message: 'Claim submitted successfully.', claim });
};

const getMine = async (req, res) => {
    const claims = await claimQuery().where('claimant').equals(req.user._id).lean();
    res.json({ claims });
};

const getReceived = async (req, res) => {
    const claims = await claimQuery().where('owner').equals(req.user._id).lean();
    res.json({ claims });
};

const getClaim = async (req, res) => {
    const claim = await Claim.findById(req.params.id)
        .populate({ path: 'item', select: 'title type category description location date image status owner', populate: { path: 'owner', select: 'name' } })
        .populate('claimant', 'name email')
        .populate('owner', 'name email')
        .lean();

    if (!claim) throw new AppError('Claim not found.', 404);

    const userId = req.user._id.toString();
    const allowed = claim.claimant._id.toString() === userId ||
        claim.owner._id.toString() === userId ||
        req.user.role === 'admin';
    if (!allowed) throw new AppError('You are not allowed to view this claim.', 403);

    const response = { claim };
    if (['Approved', 'Completed'].includes(claim.status)) {
        response.contact = {
            owner: claim.owner ? { name: claim.owner.name, email: claim.owner.email } : null,
            claimant: claim.claimant ? { name: claim.claimant.name, email: claim.claimant.email } : null
        };
    }

    res.json(response);
};

const updateStatus = async (req, res) => {
    const status = text(req.body.status, 20);
    if (!CLAIM_STATUSES.includes(status)) throw new AppError('Invalid claim status.', 400);

    const claim = await Claim.findById(req.params.id);
    if (!claim) throw new AppError('Claim not found.', 404);

    const userId = req.user._id.toString();
    const isOwner = claim.owner.toString() === userId;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) throw new AppError('Only the listing owner or an admin can review claims.', 403);
    if (claim.status === 'Completed') throw new AppError('Completed claims cannot be changed.', 400);

    if (status === 'Approved') {
        await Claim.updateMany(
            { item: claim.item, _id: { $ne: claim._id }, status: 'Pending' },
            { status: 'Rejected', reviewedAt: new Date() }
        );
        await Item.findByIdAndUpdate(claim.item, { status: 'Claimed' });
    }

    if (status === 'Completed') {
        await Item.findByIdAndUpdate(claim.item, { status: 'Resolved' });
    }

    if (status === 'Rejected') {
        const approved = await Claim.exists({ item: claim.item, status: 'Approved' });
        if (!approved) await Item.findByIdAndUpdate(claim.item, { status: 'Active' });
    }

    claim.status = status;
    claim.reviewedAt = new Date();
    await claim.save();

    res.json({ message: `Claim marked ${status.toLowerCase()}.`, claim });
};

const deleteClaim = async (req, res) => {
    const claim = await Claim.findById(req.params.id);
    if (!claim) throw new AppError('Claim not found.', 404);

    const isClaimant = claim.claimant.toString() === req.user._id.toString();
    if (!isClaimant && req.user.role !== 'admin') {
        throw new AppError('You are not allowed to remove this claim.', 403);
    }
    if (claim.status !== 'Pending' && req.user.role !== 'admin') {
        throw new AppError('Only pending claims can be withdrawn.', 400);
    }

    await claim.deleteOne();
    res.json({ message: 'Claim withdrawn successfully.' });
};

const listClaims = async (req, res) => {
    const filter = {};
    const body = req.body || {};
    if (CLAIM_STATUSES.includes(text(body.status, 20))) filter.status = body.status;
    if (req.query.status && CLAIM_STATUSES.includes(text(req.query.status, 20))) filter.status = req.query.status;

    const claims = await claimQuery().where(filter).lean();
    res.json({ claims });
};

module.exports = {
    createClaim,
    getMine,
    getReceived,
    getClaim,
    updateStatus,
    deleteClaim,
    listClaims
};
