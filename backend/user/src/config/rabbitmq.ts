import amqp from "amqplib"; 

let channel: amqp.Channel;

export const connectRabbitMQ = async () => { 
    try {
        const rabbitmqUrl = process.env.RABBITMQ_URL || "amqp://admin:admin123@localhost:5672";
        
        const connection = await amqp.connect(rabbitmqUrl);
        
        channel = await connection.createChannel();
        console.log("✅ RabbitMQ Connected Successfully!");
        
    } catch (error) {
        console.warn("⚠️ RabbitMQ Connection Failed:", error instanceof Error ? error.message : String(error));
        console.warn("⚠️ Proceeding without RabbitMQ. Make sure RabbitMQ server is running.");
    }
};

//producer function to send messages to the queue. this service sends messages to the queue. the consumer service will consume those messages from the queue and process them.
export const getRabbitMQChannel = async(queueName: string, message:any) => { //This is a message producer function. this service sends messages to the queue. the consumer service will consume those messages from the queue and process them.
    if (!channel) {    //RabbitMQ communication cannot happen without a channel.
        console.log("Rabbitmq channel is not initalized");
        return;
    }
    await channel.assertQueue(queueName, 
        { durable: true });  // durable: true means that the messages will be persisted in the queue even if the RabbitMQ server restarts. this is important for ensuring that messages are not lost in case of server failure.
                              //OTP emails must not vanish on restart.
    channel.sendToQueue(queueName,   // this send to to quue eg email_otp_queue is used in the producer function to send messages to the queue. the consumer service will consume those messages from the queue and process them.
         Buffer.from(JSON.stringify(message)),  // convert the object->json , covert json-> buffer(binary) 
         { persistent: true });  // Store this message on disk, not just memory.
        
}