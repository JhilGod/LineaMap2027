import Text from "../text/Text"
import { SIZE_TEXT, WEIGHT_TEXT } from "../text/Text.constants"
import styles from "./Logo.module.css"

const Logo = () => {
    return (
    <div className={styles.logo}>
        <Text 
            size={SIZE_TEXT.LARGE}
            weight={WEIGHT_TEXT.BOLD}
            className={styles.color}>Linea</Text>
        <Text 
            size={SIZE_TEXT.LARGE}
            weight={WEIGHT_TEXT.LIGHT}>map</Text>
    </div>)
}

export default Logo