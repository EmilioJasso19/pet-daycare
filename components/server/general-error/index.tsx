interface GeneralErrorProps {
    message?: string;
    errors?: Record<string, string | string[]>;
}

export const GeneralError = ({ message, errors }: GeneralErrorProps ) => {
    if (!message && (!errors || Object.keys(errors).length === 0)) return null;

    return (
        <div className="mb-6 p-4 rounded-lg bg-red-800/20 border border-red-800 text-red-600">
            <div className="flex items-start">
                <svg
                    className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                    />
                </svg>
                <div>
                    <span className="font-medium text-gray-950">¡Atención!</span>
                    <div className="mt-1 text-gray-800">
                        {message && <div>{message}</div>}
                        {errors && (
                            <ul className="list-disc list-inside space-y-1 mt-1">
                                {Object.entries(errors).map(([field, errorList]) =>
                                    Array.isArray(errorList)
                                        ? errorList.map((msg, i) => <li key={`${field}-${i}`}>{msg}</li>)
                                        : <li key={field}>{errorList}</li>
                                )}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
