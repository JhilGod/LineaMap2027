export const errorMiddleware = (error, req, res, next) => {
    console.error(error);
    res.status(error.statusCode ?? 500).json({
        error: error.message ?? 'Error interno del servidor'
    });
};