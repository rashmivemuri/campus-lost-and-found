const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

const stats = async (req, res) => {
    const [
        totalUsers,
        totalListings,
        lostItems,
        foundItems,
        pendingClaims,
        activeItems,
        claimedItems,
        resolvedItems,
        approvedClaims,
        rejectedClaims,
        completedClaims,
        recentItems,
        recentClaims,
        categoryBreakdown
    ] = await Promise.all([
        User.countDocuments(),
        Item.countDocuments(),
        Item.countDocuments({ type: 'LOST' }),
        Item.countDocuments({ type: 'FOUND' }),
        Claim.countDocuments({ status: 'Pending' }),
        Item.countDocuments({ status: 'Active' }),
        Item.countDocuments({ status: 'Claimed' }),
        Item.countDocuments({ status: 'Resolved' }),
        Claim.countDocuments({ status: 'Approved' }),
        Claim.countDocuments({ status: 'Rejected' }),
        Claim.countDocuments({ status: 'Completed' }),
        Item.find().sort({ createdAt: -1 }).limit(6).populate('owner', 'name').lean(),
        Claim.find().sort({ createdAt: -1 }).limit(6)
            .populate({ path: 'item', select: 'title type' })
            .populate('claimant', 'name')
            .populate('owner', 'name')
            .lean(),
        Item.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ]);

    res.json({
        stats: {
            totalUsers,
            totalListings,
            lostItems,
            foundItems,
            pendingClaims,
            activeItems,
            claimedItems,
            resolvedItems,
            approvedClaims,
            rejectedClaims,
            completedClaims
        },
        breakdown: {
            categories: categoryBreakdown.map((entry) => ({ category: entry._id, count: entry.count })),
            itemStatuses: [
                { status: 'Active', count: activeItems },
                { status: 'Claimed', count: claimedItems },
                { status: 'Resolved', count: resolvedItems }
            ],
            claimStatuses: [
                { status: 'Pending', count: pendingClaims },
                { status: 'Approved', count: approvedClaims },
                { status: 'Rejected', count: rejectedClaims },
                { status: 'Completed', count: completedClaims }
            ]
        },
        recentItems,
        recentClaims
    });
};

module.exports = { stats };
