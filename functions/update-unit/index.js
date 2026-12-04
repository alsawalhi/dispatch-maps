import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({});
const dynamoDB = DynamoDBDocumentClient.from(dynamoClient);

const tableName = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const id = Number(event.pathParameters.id);
    const body = JSON.parse(event.body || "{}");

    const updateExpressions = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    if (body.name !== undefined) {
      updateExpressions.push("#name = :name");
      expressionAttributeNames["#name"] = "name";
      expressionAttributeValues[":name"] = body.name;
    }

    if (body.status !== undefined) {
      updateExpressions.push("#status = :status");
      expressionAttributeNames["#status"] = "status";
      expressionAttributeValues[":status"] = body.status;
    }

    if (body.lat !== undefined) {
      updateExpressions.push("lat = :lat");
      expressionAttributeValues[":lat"] = body.lat;
    }

    if (body.lng !== undefined) {
      updateExpressions.push("lng = :lng");
      expressionAttributeValues[":lng"] = body.lng;
    }

    if (updateExpressions.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "No fields provided to update",
        }),
      };
    }

    const command = new UpdateCommand({
      TableName: tableName,
      Key: {
        id: id,
      },
      UpdateExpression: `SET ${updateExpressions.join(", ")}`,
      ExpressionAttributeNames:
        Object.keys(expressionAttributeNames).length > 0
          ? expressionAttributeNames
          : undefined,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: "ALL_NEW",
    });

    const response = await dynamoDB.send(command);

    return {
      statusCode: 200,
      body: JSON.stringify(response.Attributes),
    };
  } catch (error) {
    console.error("Error updating unit:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Unable to update unit",
      }),
    };
  }
};
