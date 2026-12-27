
const Passport = require('../models/Passport');
const Visa = require('../models/Visa');
const Document = require('../models/Document');
const Reminder = require('../models/Reminder');

const getDashboardAnalytics = async (req, res) => {
    try {
        const userId = req.user._id;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const next30Days = new Date(today);
        next30Days.setDate(today.getDate() + 30);

        const next90Days = new Date(today);
        next90Days.setDate(today.getDate() + 90);

        const [passports, visas, documents, reminders] =
            await Promise.all([
                Passport.find({ user: userId }).select(
                    'fullName country expiryDate'
                ),
                Visa.find({ user: userId }).select(
                    'country visaType expiryDate status'
                ),
                Document.find({
                    user: userId,
                    expiryDate: { $ne: null }
                }).select(
                    'documentName documentType expiryDate'
                ),
                Reminder.find({ user: userId }).select(
                    'title reminderDate status reminderType'
                )
            ]);

        const getExpiryStats = (items) => {
            return items.reduce(
                (stats, item) => {
                    const expiry = new Date(item.expiryDate);
                    expiry.setHours(0, 0, 0, 0);

                    if (expiry < today) {
                        stats.expired++;
                    } else if (expiry <= next30Days) {
                        stats.expiringSoon++;
                    } else if (expiry <= next90Days) {
                        stats.upcoming++;
                    } else {
                        stats.valid++;
                    }

                    return stats;
                },
                {
                    total: items.length,
                    valid: 0,
                    expiringSoon: 0,
                    upcoming: 0,
                    expired: 0
                }
            );
        };

        const passportStats = getExpiryStats(passports);

        const activeVisas = visas.filter(
            (visa) => visa.status !== 'Cancelled'
        );

        const visaStats = getExpiryStats(activeVisas);

        const documentStats = getExpiryStats(documents);

        const upcomingExpiries = [
            ...passports.map((item) => ({
                name: `Passport - ${item.fullName}`,
                type: 'Passport',
                expiryDate: item.expiryDate
            })),

            ...visas
                .filter((item) => item.status !== 'Cancelled')
                .map((item) => ({
                    name: `${item.country} - ${item.visaType}`,
                    type: 'Visa',
                    expiryDate: item.expiryDate
                })),

            ...documents.map((item) => ({
                name: item.documentName,
                type: item.documentType,
                expiryDate: item.expiryDate
            }))
        ]
            .filter((item) => {
                const expiry = new Date(item.expiryDate);
                expiry.setHours(0, 0, 0, 0);

                return expiry >= today && expiry <= next90Days;
            })
            .sort(
                (a, b) =>
                    new Date(a.expiryDate) -
                    new Date(b.expiryDate)
            );

        const expiredDocuments = [
            ...passports
                .filter((item) => new Date(item.expiryDate) < today)
                .map((item) => ({
                    name: `Passport - ${item.fullName}`,
                    type: 'Passport',
                    expiryDate: item.expiryDate
                })),

            ...visas
                .filter(
                    (item) =>
                        item.status !== 'Cancelled' &&
                        new Date(item.expiryDate) < today
                )
                .map((item) => ({
                    name: `${item.country} - ${item.visaType}`,
                    type: 'Visa',
                    expiryDate: item.expiryDate
                })),

            ...documents
                .filter((item) => new Date(item.expiryDate) < today)
                .map((item) => ({
                    name: item.documentName,
                    type: item.documentType,
                    expiryDate: item.expiryDate
                }))
        ];

        const reminderStats = {
            total: reminders.length,
            pending: reminders.filter(
                (item) => item.status === 'Pending'
            ).length,
            completed: reminders.filter(
                (item) => item.status === 'Completed'
            ).length
        };

        return res.status(200).json({
            success: true,
            analytics: {
                overview: {
                    totalPassports: passports.length,
                    totalVisas: visas.length,
                    activeVisas: activeVisas.length,
                    totalDocuments: documents.length,
                    totalReminders: reminders.length
                },
                passportStats,
                visaStats,
                documentStats,
                reminderStats,
                upcomingExpiries,
                expiredDocuments
            }
        });

    } catch (error) {
        console.error('Dashboard Analytics Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to load dashboard analytics.'
        });
    }
};

module.exports = { getDashboardAnalytics };
