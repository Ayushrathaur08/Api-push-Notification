const express = require('express');
require('dotenv').config();

const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const { swaggerUi, specs } = require('./swagger');
const useragent = require('express-useragent');



dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(useragent.express()); // this is for device detection


app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>{
    console.log(`Server running on port ${PORT}`);
    console.log(`Swagger Docs available at: http://localhost:${PORT}/api-docs`);
});
