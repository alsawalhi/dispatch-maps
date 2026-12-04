import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({});
const dynamoDB = DynamoDBDocumentClient.from(dynamoClient);

const tableName = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const id = Number(event.pathParameters.id);

    const command = new DeleteCommand({
      TableName: tableName,
      Key: {
        id: id,
      },
      ReturnValues: "ALL_OLD",
    });

    const response = await dynamoDB.send(command);

    if (!response.Attributes) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          message: "Unit not found",
        }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Unit deleted successfully",
        unit: response.Attributes,
      }),
    };
  } catch (error) {
    console.error("Error deleting unit:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Unable to delete unit",
      }),
    };
  }
};
