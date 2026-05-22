import amqp from 'amqplib'; // AMQP client for RabbitMQ
import nodemailer from 'nodemailer'; // Library to send emails
import dotenv from 'dotenv'; // Loads environment variables from .env

dotenv.config(); // Initialize environment variables

export const startSendOtpConsumer = async () => { // Exported function to start the OTP consumer
    try { // Top-level try to catch connection/startup errors
        const connection = await amqp.connect({ // Connect to RabbitMQ server
            protocol: 'amqp', // Use AMQP protocol
            hostname: process.env.RABBITMQ_HOST, // RabbitMQ host from env
            port: 5672, // Default RabbitMQ port
            username: process.env.RABBITMQ_USERNAME, // RabbitMQ username from env
            password: process.env.RABBITMQ_PASSWORD, // RabbitMQ password from env
        });

        const channel = await connection.createChannel(); // Create channel for messaging
        const queueName = 'send-otp'; // Queue name for OTP emails

        await channel.assertQueue(queueName, { durable: true }); // Ensure queue exists and is durable
        console.log("✅ mailservice consumer started , listening for otp emails"); // Log consumer start
        
        channel.consume(queueName, async (msg: amqp.Message | null) => { // Consume messages from queue
            if (msg) { // If a message was received
                try { // Attempt to process the message
                    const { to, subject, body } = JSON.parse(msg.content.toString()); // Parse message payload
                    const transporter = nodemailer.createTransport({ // Create SMTP transporter
                        host: "smtp.gmail.com", // Gmail SMTP host
                        port: 465, // Secure SMTP port
                        secure: true, // Use SSL/TLS
                        auth: { // SMTP authentication
                            user: process.env.USER, // Email user from env
                            pass: process.env.PASSWORD, // Email password from env
                        },
                    });

                    await transporter.sendMail({ // Send the email
                        from: "CHAT-APP", // From header
                        to, // Recipient address
                        subject, // Email subject
                        html: body, // Email body (HTML)
                    });
                    console.log(`OTP mail sent to ${to}`); // Log success

                    channel.ack(msg); // Acknowledge message processing success
                } catch (error) { // Error while processing single message
                    console.warn("⚠️ Failed to process OTP email message:", error instanceof Error ? error.message : String(error)); // Log processing error
                    channel.nack(msg, false, false); // Reject the message without requeuing
                }
            }
        });
    } catch (error) { // Error during consumer startup
        console.warn("⚠️ Failed to start OTP consumer:", error instanceof Error ? error.message : String(error)); // Log startup error
    }
};