import clsx from "clsx";
import styles from "./Text.module.css";

import {
    SIZE_TEXT,
    WEIGHT_TEXT,
    TYPE_TEXT,
    COLOR_TEXT,
    ALIGN_TEXT,
    TRANSFORM_TEXT,
    ANIMATION_TEXT
} from "./Text.constants";

const Text = ({
    children,
    size = SIZE_TEXT.AUTO,
    weight = WEIGHT_TEXT.NORMAL,
    type = TYPE_TEXT.NORMAL,
    color = COLOR_TEXT.BLACK,
    align = ALIGN_TEXT.LEFT,
    transform = TRANSFORM_TEXT.NONE,
    animation = ANIMATION_TEXT.NONE,
    className,
    ...props
}) => {

    return (
        <span
            className={clsx(
                styles.text,
                styles[`size-${size.toLowerCase()}`],
                styles[`weight-${weight.toLowerCase()}`],
                styles[`type-${type.toLowerCase()}`],
                styles[`color-${color.toLowerCase()}`],
                styles[`align-${align.toLowerCase()}`],
                styles[`transform-${transform.toLowerCase()}`],
                styles[`animation-${animation.toLowerCase()}`],
                className
            )}
            {...props}
        >
            {children}
        </span>
    );
};

export default Text;