import { useState } from "react";
import Metadata_app from "../models/metadata/Metadata_app";
import { UserConfigContext } from "./UserConfigCotext";
import Mapa_info from "../models/mapa/Mapa";

export const UserConfigProvider = ({ children }) => {
    const [metadata, setMetadata] = useState(
        new Metadata_app(
            "Arica", 
            new Mapa_info(
                [
                    [-18.57, -70.40],
                    [-18.38, -70.22]
                ],
                12,
                18
            )
        )
    );
    
    return (
        <UserConfigContext.Provider
            value={{
                metadata,
                setMetadata
            }}
        >
            {children}
        </UserConfigContext.Provider>
    );
};