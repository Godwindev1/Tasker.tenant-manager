

export const GetJwtExpiryTime = () => {
    const expiresInMs = parseInt(process.env.JWT_EXPIRES_IN_MS ?? "900000", 10); //default 15 minutes

    console.log(expiresInMs, "ExpireJwt time");
    // Calculate the absolute expiration timestamp
    const jwtExpiresAt = Date.now() + expiresInMs;
    return jwtExpiresAt;
}

