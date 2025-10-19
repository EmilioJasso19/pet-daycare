interface PrimaryButtonProps {
    className?: string;
    disabled?: boolean;
    children?: React.ReactNode;
    [key: string]: any;
}

export function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: PrimaryButtonProps) {
    return (
        <button
            {...props}
            className={
                `cursor-pointer inline-flex items-center text-center justify-center rounded-md border border-transparent px-4 py-2 text-xs uppercase tracking-widest bg-blue-700 text-white shadow-md hover:shadow-lg hover:bg-[#15588F] hover:text-gray-100 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
