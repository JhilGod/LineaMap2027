// Input.jsx

import clsx from "clsx"
import styles from "./Input.module.css"
import direccion from "./Input.constant.js"

/**@author ian-crystal */
const Input = ({ className, placeholder="", svgLucide, svgDirection=direccion.LEFT, type, ...props }) => {
    if (!Object.values(direccion).includes(svgDirection)) {
        throw new Error("La posición del svg para ubicarlo en el input es incorrecta");
    }

    const Logo = svgLucide
    return <div className={clsx(className, styles.contain)}>
        {svgDirection === direccion.LEFT && Logo && <Logo />}
        <input type={type ? type : "text"} placeholder={placeholder} className={styles.input} {...props} />
        {svgDirection === direccion.RIGHT && Logo && <Logo />}
    </div>
}

export default Input