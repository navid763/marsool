export default function NarrowLayout({ children }: React.PropsWithChildren) {
    return (
        <div className="mx-auto flex flex-col items-center w-full max-w-2xl px-4 py-10 rounded-lg shadow-lg">
            {children}
        </div>

    );
}
