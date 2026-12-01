export const getEnv = (key) => {
    const value = process.env[key];
    if (value === undefined) {
        throw new Error(`La variable ${key} no existe.`);
    }

    return value;
};