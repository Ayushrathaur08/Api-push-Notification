const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Auth API',
            version: '1.0.0',
            description: 'API for User Authentication with OTP'
        },
        servers: [
            { url: 'http://localhost:5000' }
        ]
    },
    apis: ['./routes/*.js'], // scan route files for docs
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };
