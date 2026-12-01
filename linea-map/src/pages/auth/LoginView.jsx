// src/pages/auth/LoginView.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../config/firebase";
import { User, Lock, LogIn } from "lucide-react";
import styles from "./LoginView.module.css";
import Logo from "../../components/Logo/Logo";
import Input from "../../components/input/Input";
import Button from "../../components/button/Button";
import direccion from "../../components/input/Input.constant";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION, BUTTON_STATE } from "../../components/button/Button.constants";

const LoginView = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // Intento de conexión real con Firebase
            await signInWithEmailAndPassword(auth, email, password);
            navigate("/admin");
        } catch (err) {
            setError("Correo o contraseña incorrectos.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles["login-container"]}>
            <form className={styles["login-card"]} onSubmit={handleLogin}>
                <div className={styles["logo-wrapper"]}>
                    <Logo />
                </div>
                
                {error && <div className={styles["error-message"]}>{error}</div>}
                
                <div className={styles["input-wrapper"]}>
                    <Input 
                        placeholder="Correo electrónico" 
                        type="email"
                        svgLucide={User} 
                        svgDirection={direccion.LEFT}
                        className={styles["full-width-input"]}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <Input 
                        placeholder="Contraseña" 
                        type="password"
                        svgLucide={Lock} 
                        svgDirection={direccion.LEFT}
                        className={styles["full-width-input"]}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <Button 
                    type="submit"
                    text={loading ? "Verificando..." : "Ingresar"}
                    svgLucide={LogIn}
                    buttonType={BUTTON_TYPE.PRIMARY}
                    buttonSize={BUTTON_SIZE.LARGE}
                    buttonRadius={BUTTON_RADIUS.MEDIUM}
                    buttonAnimation={BUTTON_ANIMATION.ELEVATE}
                    buttonState={loading ? BUTTON_STATE.LOADING : BUTTON_STATE.ENABLED}
                    style={{ width: "100%" }}
                />
            </form>
        </div>
    );
};

export default LoginView;