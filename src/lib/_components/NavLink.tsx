'use client';

import { cn } from '@/lib/_utils/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { forwardRef } from 'react';

interface NavLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    end?: boolean;
    activeClassName?: string;
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
    ({ href, end = false, className, activeClassName, children, ...props }, ref) => {
        const pathname = usePathname();
        const isActive = end ? pathname === href : pathname.startsWith(href);
        return (
            <Link
                ref={ref}
                href={href}
                className={cn(className, isActive && activeClassName)}
                {...props}
            >
                {children}
            </Link>
        );
    },
);
NavLink.displayName = 'NavLink';

export { NavLink };
