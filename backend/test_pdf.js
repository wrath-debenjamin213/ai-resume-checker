const fs = require('fs');
const pdfParse = require('pdf-parse');

const dataBuffer = fs.readFileSync('test_resume.pdf');
pdfParse(dataBuffer).then(function (data) {
    console.log(data.text);
}).catch(function (err) {
    console.error("error", err);
});
