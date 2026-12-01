const HBox = ({
    children,
    gap = 0,
    align = "center",
    justify = "flex-start",
    style = {},
    ...props
}) => {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "row",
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


export default HBox;