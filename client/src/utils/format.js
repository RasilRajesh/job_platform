export const formatSalary = (salary, payType = 'fixed') => {
    if (payType === 'unpaid') return 'Unpaid';
    if (salary === undefined || salary === null) return 'Not disclosed';

    // If salary is just a raw number (backwards compatibility)
    if (typeof salary === 'number') {
        return `₹${salary.toLocaleString('en-IN')}/month`;
    }

    if (typeof salary === 'object') {
        const { min, max, unit = 'per-month', currency = 'INR' } = salary;
        const symbol = currency === 'INR' ? '₹' : '$';

        if (unit === 'LPA') {
            if (min && max && min !== max) {
                return `${symbol}${min} - ${max} LPA`;
            }
            return `${symbol}${min || max || 0} LPA`;
        }

        if (unit === 'thousands-month') {
            if (min && max && min !== max) {
                return `${symbol}${min}K - ${max}K/month`;
            }
            return `${symbol}${min || max || 0}K/month`;
        }

        if (unit === 'per-week') {
            if (min && max && min !== max) {
                return `${symbol}${min.toLocaleString('en-IN')} - ${max.toLocaleString('en-IN')}/week`;
            }
            return `${symbol}${(min || max || 0).toLocaleString('en-IN')}/week`;
        }

        if (unit === 'per-year') {
            if (min && max && min !== max) {
                return `${symbol}${min.toLocaleString('en-IN')} - ${max.toLocaleString('en-IN')}/year`;
            }
            return `${symbol}${(min || max || 0).toLocaleString('en-IN')}/year`;
        }

        // Default: per-month
        if (min && max && min !== max) {
            return `${symbol}${min.toLocaleString('en-IN')} - ${max.toLocaleString('en-IN')}/month`;
        }
        return `${symbol}${(min || max || 0).toLocaleString('en-IN')}/month`;
    }

    return String(salary);
};

export const formatDate = (value) => {
    if (!value) return '';
    return new Date(value).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

export const formatTimeAgo = (value) => {
    if (!value) return '';
    const date = new Date(value);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks}w ago`;
    return formatDate(value);
};

export const recruiterIdFromJob = (job) => {
    if (!job?.recruiter) return '';
    return typeof job.recruiter === 'object' ? job.recruiter._id : job.recruiter;
};
