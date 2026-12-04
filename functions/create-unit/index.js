import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({});
const dynamoDB = DynamoDBDocumentClient.from(dynamoClient);

const tableName = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");

    const unit = {
      id: body.id,
      name: body.name,
      status: body.status,
      lat: body.lat,
      lng: body.lng,
    };

    const command = new PutCommand({
      TableName: tableName,
      Item: unit,
    });

    await dynamoDB.send(command);

    return {
      statusCode: 201,
      body: JSON.stringify(unit),
    };
  } catch (error) {
    console.error("Error creating unit:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Unable to create unit",
      }),
    };
  }
};
