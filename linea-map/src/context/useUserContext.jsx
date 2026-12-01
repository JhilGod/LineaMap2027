import { useContext } from "react";
import { UserConfigContext } from "./UserConfigCotext";

/**
 * @typedef {import("../models/metadata/Metadata").default} Metadata_app
 */

/**
 * @returns {{
 *   metadata: Metadata_app,
 *   setMetadata: import("react").Dispatch<import("react").SetStateAction<Metadata_app>>
 * }}
 */
export const useUserContext = () => {
    return useContext(UserConfigContext);
};