package com.rainbowforest.apigateway.security;

import com.netflix.zuul.ZuulFilter;
import com.netflix.zuul.context.RequestContext;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import javax.servlet.http.HttpServletRequest;

@Component
public class JwtAuthenticationFilter extends ZuulFilter {

    @Value("${app.jwtSecret:MySuperSecretKeyForJwtWhichMustBeLongEnoughForHS512}")
    private String jwtSecret;

    @Override
    public String filterType() {
        return "pre";
    }

    @Override
    public int filterOrder() {
        return 1;
    }

    @Override
    public boolean shouldFilter() {
        RequestContext ctx = RequestContext.getCurrentContext();
        HttpServletRequest request = ctx.getRequest();
        String uri = request.getRequestURI();
        String method = request.getMethod();

        // Skip filtering for OPTIONS (Pre-flight CORS)
        if ("OPTIONS".equalsIgnoreCase(method)) {
            return false;
        }

        // Skip filtering for auth endpoints and registration
        if (uri.contains("/api/auth/")) return false;
        if (uri.contains("/api/accounts/password-reset/")) return false;
        if (uri.contains("/users") && "POST".equalsIgnoreCase(method)) return false;
        
        // Skip filtering for public catalog endpoints
        if (uri.contains("/api/catalog/products") && "GET".equalsIgnoreCase(method)) return false;

        // Skip filtering for cart endpoints (anonymous carts)
        if (uri.contains("/api/shop/cart")) return false;

        return true;
    }

    @Override
    public Object run() {
        RequestContext ctx = RequestContext.getCurrentContext();
        HttpServletRequest request = ctx.getRequest();

        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            ctx.setSendZuulResponse(false);
            ctx.setResponseStatusCode(HttpStatus.UNAUTHORIZED.value());
            ctx.setResponseBody("Missing or invalid Authorization header");
            return null;
        }

        String token = header.replace("Bearer ", "");

        try {
            Claims claims = Jwts.parser()
                    .setSigningKey(jwtSecret)
                    .parseClaimsJws(token)
                    .getBody();

            String userId = claims.getSubject();
            String role = claims.get("role", String.class);
            String username = claims.get("username", String.class);

            // Forward user info to downstream microservices
            ctx.addZuulRequestHeader("X-User-Id", userId);
            ctx.addZuulRequestHeader("X-User-Role", role);
            ctx.addZuulRequestHeader("X-User-Name", username);

        } catch (Exception e) {
            ctx.setSendZuulResponse(false);
            ctx.setResponseStatusCode(HttpStatus.UNAUTHORIZED.value());
            ctx.setResponseBody("Invalid JWT Token");
        }

        return null;
    }
}
