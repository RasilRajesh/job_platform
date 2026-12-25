import { NavLink } from 'react-router-dom';

/**
 * Shared sidebar for dashboards. Links are real routes, so no data is changed.
 */
export default function DashboardSidebar({ title = 'Workspace', links = [] }) {
    const navClass = ({ isActive }) => `dash-nav-link${isActive ? ' active' : ''}`;

    return (
        <aside className="dash-sidebar" aria-label={title}>
            <span className="dash-sidebar-title">{title}</span>
            {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={`${to}-${label}`} to={to} end={end} className={navClass}>
                    {Icon && <Icon size={16} />}
                    <span>{label}</span>
                </NavLink>
            ))}
        </aside>
    );
}
