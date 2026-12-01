import clsx from "clsx";
import styles from "./Button.module.css";

import {
    POSITION_SVG,
    SIZE_SVG,
    ANIMATION_SVG,
    SIZE_TEXT,
    TYPE_TEXT,
    BUTTON_SIZE,
    BUTTON_TYPE,
    BUTTON_ANIMATION,
    BUTTON_RADIUS,
    BUTTON_STATE
} from "./Button.constants";

const Button = ({
    children,
    text,

    svgLucide: Icon,
    svgPosition = POSITION_SVG.LEFT,
    svgSize = SIZE_SVG.AUTO,
    svgAnimation = ANIMATION_SVG.NONE,

    textSize = SIZE_TEXT.AUTO,
    textType = TYPE_TEXT.NORMAL,

    buttonSize = BUTTON_SIZE.MEDIUM,
    buttonType = BUTTON_TYPE.PRIMARY,
    buttonAnimation = BUTTON_ANIMATION.NONE,
    buttonRadius = BUTTON_RADIUS.MEDIUM,
    buttonState = BUTTON_STATE.ENABLED,

    className,
    ...props
}) => {

    const isDisabled = buttonState === BUTTON_STATE.DISABLED;
    return (
        <button
            disabled={isDisabled}
            className={clsx(
                styles.button,
                // BUTTON
                styles[`button-size-${buttonSize.toLowerCase()}`],
                styles[`button-type-${buttonType.toLowerCase()}`],
                styles[`button-radius-${buttonRadius.toLowerCase()}`],
                styles[`button-animation-${buttonAnimation.toLowerCase()}`],
                // STATE
                styles[`button-state-${buttonState.toLowerCase()}`],
                className
            )}
            {...props}
        >
            {
                Icon &&
                svgPosition === POSITION_SVG.LEFT && (
                    <Icon
                        className={clsx(
                            styles.icon,
                            styles[`icon-size-${svgSize.toLowerCase()}`],
                            styles[`icon-animation-${svgAnimation.toLowerCase()}`]
                        )}
                    />
                )
            }
            {
                children ??
                (
                    text &&
                    <span
                        className={clsx(
                            styles.text,
                            // TEXT SIZE
                            styles[`text-size-${textSize.toLowerCase()}`],
                            // TEXT TYPE
                            styles[`text-type-${textType.toLowerCase()}`]
                        )}
                    >
                        {text}
                    </span>
                )
            }
            {
                Icon &&
                svgPosition === POSITION_SVG.RIGHT && (
                    <Icon
                        className={clsx(
                            styles.icon,
                            styles[`icon-size-${svgSize.toLowerCase()}`],
                            styles[`icon-animation-${svgAnimation.toLowerCase()}`]
                        )}
                    />
                )
            }
        </button>
    );
};

export default Button;