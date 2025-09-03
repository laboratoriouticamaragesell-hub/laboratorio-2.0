
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

const testList = [
    { id: 1, name: "EHS", usage: 5 },
    { id: 2, name: "WISC", usage: 3 },
];

router.get('/list', (req, res) => {
    res.json(testList);
});

router.post('/request', async (req, res) => {
    const { testName, userName } = req.body;
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: 'tu_correo@gmail.com', pass: 'tu_password' }
    });

    const mailOptions = {
        from: 'tu_correo@gmail.com',
        to: 'dariomuzo@uti.edu.ec',
        subject: `Solicitud de test: ${testName}`,
        text: `El usuario ${userName} solicita el test ${testName}.`
    };

    try {
        await transporter.sendMail(mailOptions);
        res.send('Correo enviado correctamente');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

module.exports = router;
