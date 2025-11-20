const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateBill = async (booking, paymentStatus) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument();
            const fileName = `bill_${booking._id}_${Date.now()}.pdf`;
            const filePath = path.join(__dirname, '..', 'temp', fileName);

            // Ensure temp directory exists
            if (!fs.existsSync(path.join(__dirname, '..', 'temp'))) {
                fs.mkdirSync(path.join(__dirname, '..', 'temp'));
            }

            // Pipe PDF to file
            doc.pipe(fs.createWriteStream(filePath));

            // Add company logo/header
            doc.fontSize(20).text('Dynamic Wander Guide', { align: 'center' });
            doc.moveDown();
            doc.fontSize(16).text('Travel Booking Bill', { align: 'center' });
            doc.moveDown();

            // Add booking details
            doc.fontSize(12);
            doc.text(`Booking ID: ${booking._id}`);
            doc.text(`Date: ${new Date().toLocaleString()}`);
            doc.moveDown();

            // Customer details
            doc.text('Customer Details:');
            doc.text(`Name: ${booking.userName}`);
            doc.text(`Email: ${booking.userEmail}`);
            doc.text(`Phone: ${booking.userPhone}`);
            doc.moveDown();

            // Hotel details
            doc.text('Booking Details:');
            doc.text(`Hotel: ${booking.hotelName}`);
            doc.text(`Room Type: ${booking.roomType}`);
            doc.text(`Number of Rooms: ${booking.rooms}`);
            doc.text(`Number of Members: ${booking.members}`);
            doc.text(`Check-in Date: ${booking.checkIn.toLocaleDateString()}`);
            doc.text(`Check-out Date: ${booking.checkOut.toLocaleDateString()}`);
            doc.text(`Number of Nights: ${booking.nights}`);
            doc.moveDown();

            // Payment details
            doc.text('Payment Details:');
            doc.text(`Price per Room per Night: ${booking.currency} ${booking.pricePerRoomPerNight}`);
            doc.text(`Total Amount: ${booking.currency} ${booking.totalAmount}`);
            doc.text(`Payment Status: ${paymentStatus}`);
            if (booking.paymentId) {
                doc.text(`Payment ID: ${booking.paymentId}`);
            }
            doc.moveDown();

            // Terms and conditions
            doc.fontSize(10);
            doc.text('Terms and Conditions:', { underline: true });
            doc.text('1. This is a computer-generated bill and does not require signature.');
            doc.text('2. Please keep this bill for future reference.');
            doc.text('3. For any queries, please contact our customer support.');

            // Footer
            doc.moveDown();
            doc.fontSize(8);
            doc.text('Dynamic Wander Guide - Your Travel Partner', { align: 'center' });
            doc.text('© 2025 All Rights Reserved', { align: 'center' });

            // Finalize the PDF
            doc.end();

            // Return the file path once PDF is created
            doc.on('end', () => resolve({ filePath, fileName }));
        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generateBill };