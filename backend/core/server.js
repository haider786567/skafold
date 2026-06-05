import express from 'express';
import morgan from 'morgan';

const app = express();
app.use(morgan('dev'));

app.get("/", (req, res) => {
    res.json({ message: "Hello again i changed core again !" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Core service is running on port ${PORT}`);
});