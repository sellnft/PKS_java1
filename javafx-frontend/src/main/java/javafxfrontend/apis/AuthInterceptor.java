package javafxfrontend.apis;

import com.fasterxml.jackson.databind.ObjectMapper;
import javafxfrontend.dto.UserResponseLoginDto;
import okhttp3.*;

import java.io.IOException;

public class AuthInterceptor implements Interceptor {

    private static final String BASE_URL = "http://localhost:8080";
    private final OkHttpClient refreshClient = new OkHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public Response intercept(Chain chain) throws IOException {
        Request originalRequest = chain.request();
        String path = originalRequest.url().encodedPath();

        // 1. Не трогаем запросы логина и рефреша (чтобы не зациклиться)
        if (path.contains("/api/users/login")) {
            return chain.proceed(originalRequest);
        }

        String token = SecureTokenStorage.getAccessToken();
        if (token == null) {
            return chain.proceed(originalRequest);
        }

        // 2. Подставляем текущий access-токен
        Request newRequest = originalRequest.newBuilder()
                .header("Authorization", "Bearer " + token)
                .build();

        Response response = chain.proceed(newRequest);

        // 3. Если access протух (401), пытаемся обновить
        if (response.code() == 401) {
            response.close(); // Закрываем старый ответ

            String refreshToken = SecureTokenStorage.getRefreshToken();
            if (refreshToken == null) {
                return chain.proceed(originalRequest);
            }

            // Синхронизация, чтобы несколько потоков не начали обновление одновременно
            synchronized (this) {
                // Проверяем, не обновил ли токен кто-то другой, пока мы ждали
                String currentToken = SecureTokenStorage.getAccessToken();
                if (currentToken != null && !currentToken.equals(token)) {
                    return retryWithNewToken(chain, originalRequest, currentToken);
                }

                // Пытаемся обновить токен
                if (tryRefreshToken(refreshToken)) {
                    String newToken = SecureTokenStorage.getAccessToken();
                    return retryWithNewToken(chain, originalRequest, newToken);
                } else {
                    // Если рефреш не прошел (истек или украден), чистим токены
                    SecureTokenStorage.clearTokens();
                    // Возвращаем 401, чтобы приложение выкинуло на экран логина
                    return chain.proceed(originalRequest);
                }
            }
        }

        return response;
    }

    // Вспомогательный метод для повторного запроса с новым токеном
    private Response retryWithNewToken(Chain chain, Request originalRequest, String newToken) throws IOException {
        Request retryRequest = originalRequest.newBuilder()
                .header("Authorization", "Bearer " + newToken)
                .build();
        return chain.proceed(retryRequest);
    }

    // Синхронный запрос на /refresh
    private boolean tryRefreshToken(String refreshToken) {
        try {
            String json = "{\"refresh\": \"" + refreshToken + "\"}";
            RequestBody body = RequestBody.create(MediaType.parse("application/json"), json);

            Request request = new Request.Builder()
                    .url(BASE_URL + "/api/users/login/refresh")
                    .post(body)
                    .build();

            try (Response response = refreshClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();

                    // Используем Jackson для парсинга JSON в твой record
                    UserResponseLoginDto newTokens = objectMapper.readValue(responseBody, UserResponseLoginDto.class);

                    SecureTokenStorage.saveTokens(newTokens.access(), newTokens.refresh());
                    return true;
                }
            }
        } catch (Exception e) {
            System.err.println("Ошибка при обновлении токена: " + e.getMessage());
        }
        return false;
    }
}