const VBox = ({
    children,
    gap = 0,
    align = "stretch",
    justify = "flex-start",
    style = {},
    ...props
}) => {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                gap: `${gap}px`,
                alignItems: align,
                justifyContent: justify,
                ...style
            }}
            {...props}
        >
            {children}
        </div>
    );
};


export default VBox;