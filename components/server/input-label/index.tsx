interface InputLabelProps {
    value?: string;
    className?: string;
    children?: React.ReactNode;
    required?: boolean;
    [key: string]: any;
}

export const InputLabel = ({
    value,
    className = '',
    children,
    required = false,
    ...props
}: InputLabelProps) => {
    return (
        <label
            {...props}
            className={
                `block text-sm font-medium text-gray-700` +
                className
            }
        >
            {value ? value : children}
            {required && <span className="text-red-500 ml-1">*</span>}
        </label>
    );
}
