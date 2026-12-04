import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({});

const dynamoDB =
  DynamoDBDocumentClient.from(dynamoClient);

const tableName = process.env.TABLE_NAME;

export const handler = async (event, context) => {
  console.log("Event:", event);
  console.log("Request ID:", context.awsRequestId);

  try {
    const command = new ScanCommand({
      TableName: tableName,
    });

    const response = await dynamoDB.send(command);

    const units = response.Items || [];

    units.sort((a, b) => a.id - b.id);

    return {
      statusCode: 200,
      body: JSON.stringify(units),
    };
  } catch (error) {
    console.error(
      "Error reading units from DynamoDB:",
      error
    );

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Unable to retrieve units",
      }),
    };
  }
};