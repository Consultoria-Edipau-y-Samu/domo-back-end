import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import jwt, { TokenExpiredError } from "jsonwebtoken";
import {
  postUser,
  getUser,
  isEmailTaken,
  authenticateUser,
  deleteUser,
} from "./services/userService";
import { createReview, getReviewsByAddress } from "./services/reviewService";
import {
  corsHeaders,
  preflightHeaders,
  sameSiteFor,
  getTokenFromEvent,
  setAuthCookie,
  clearAuthCookie,
} from "./utils/cookieJWTHelpers";

// --- Handler -----------------------------------------------------------------

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const methodType = event.httpMethod || "";

  // Preflight
  if (methodType.toUpperCase() === "OPTIONS") {
    return {
      statusCode: 200,
      headers: preflightHeaders(event),
      body: "",
    };
  }

  // Shared CORS headers for actual requests
  const sharedHeaders: Record<string, string> = {
    ...corsHeaders(event),
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "content-type,authorization",
    // No need to expose Set-Cookie (HttpOnly cannot be read by JS)
  };

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const method = body.method;

    // Public methods do not require JWT
    //deleteUser is not public
    const publicMethods = ["authenticateUser", "postUser", "isEmailTaken", "isUsernameTaken"];

    // JWT gate
    let userIdFromToken: string | null = null;
    let usernameFromToken: string | null = null;
    let emailFromToken: string | null = null;

    if (!publicMethods.includes(method)) {
      const token = getTokenFromEvent(event);
      if (!token) {
        return {
          statusCode: 401,
          headers: sharedHeaders,
          body: JSON.stringify({ error: "Unauthorized: No token provided" }),
        };
      }
      try {
        const decoded = jwt.verify(token, "superSecret") as any;
        emailFromToken = decoded.email;
      } catch (e) {
        const isExpired = e instanceof TokenExpiredError;
        return {
          statusCode: 401,
          headers: sharedHeaders,
          body: JSON.stringify({ error: isExpired ? "TOKEN_EXPIRED" : "INVALID_TOKEN" }),
        };
      }
    }

    // Helper to send JSON with shared headers
    const respond = (statusCode: number, result: any): APIGatewayProxyResult => ({
      statusCode,
      headers: sharedHeaders,
      body: JSON.stringify(result),
    });

    // Router
    switch (method) {
      case "postUser":
        return respond(200, await postUser(body));

      case "getUser":
        return respond(200, await getUser({ email: emailFromToken }));

      case "isEmailTaken":
        return respond(200, await isEmailTaken({ email: body.email }));

      case "authenticateUser": {
        const { success, user, token, expiresAt } = await authenticateUser(body);
        const samesite = sameSiteFor(event);
        return {
          statusCode: 200,
          headers: {
            ...sharedHeaders,
            "Set-Cookie": setAuthCookie(token, samesite),
          },
          body: JSON.stringify({ success, user, expiresAt }),
        };
      }

      case "logoutUser":
        return {
          statusCode: 200,
          headers: {
            ...sharedHeaders,
            "Set-Cookie": clearAuthCookie(sameSiteFor(event)),
          },
          body: JSON.stringify({ success: true, message: "Logged out" }),
        };

      case "deleteUser":
        return respond(200, await deleteUser({ email: emailFromToken }));

      // Review methods
      case "createReview":
        return respond(200, await createReview({ email: emailFromToken, ...body }));

      case "getReviewsByAddress":
        return respond(200, await getReviewsByAddress(body.addressKey));

      default:
        console.warn("Unknown or missing method in request body.");
        return respond(400, { error: "Unknown method" });
    }
  } catch (err: any) {
    console.error("Handler error:", err);
    return {
      statusCode: 500,
      headers: sharedHeaders,
      body: JSON.stringify({ error: "Internal error", message: err.message }),
    };
  }
};
