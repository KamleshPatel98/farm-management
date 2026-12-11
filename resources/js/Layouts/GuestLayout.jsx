import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-gray-100 pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link
                    href="/"
                    className="inline-flex items-center gap-3 text-lg font-semibold text-gray-800 hover:text-gray-900"
                >
                    <ApplicationLogo className="h-12 w-12 shrink-0 fill-current text-gray-600 sm:h-16 sm:w-16" />
                    <span>Farm Management</span>
                </Link>
            </div>
            <div className="mt-6 w-full overflow-hidden bg-white px-6 py-4 shadow-md sm:max-w-md sm:rounded-lg">
                {children}
            </div>
        </div>
    );
}
