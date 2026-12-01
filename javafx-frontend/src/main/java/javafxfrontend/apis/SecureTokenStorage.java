package javafxfrontend.apis;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public class SecureTokenStorage {
    private static final Path ACCESS_FILE = Paths.get("data", "access.txt");
    private static final Path REFRESH_FILE = Paths.get("data", "refresh.txt");

    static {
        try {
            Files.createDirectories(ACCESS_FILE.getParent());
        } catch (IOException e) {
            System.err.println("Не удалось создать папку data");
        }
    }

    // Сохраняем оба токена
    public static void saveTokens(String access, String refresh) {
        try {
            Files.writeString(ACCESS_FILE, access);
            Files.writeString(REFRESH_FILE, refresh);
        } catch (IOException e) {
            System.err.println("Ошибка сохранения токенов");
        }
    }

    public static String getAccessToken() {
        try {
            if (Files.exists(ACCESS_FILE)) {
                return Files.readString(ACCESS_FILE);
            }
        } catch (IOException e) {
            System.err.println("Ошибка чтения access токена");
        }
        return null;
    }

    public static String getRefreshToken() {
        try {
            if (Files.exists(REFRESH_FILE)) {
                return Files.readString(REFRESH_FILE);
            }
        } catch (IOException e) {
            System.err.println("Ошибка чтения refresh токена");
        }
        return null;
    }

    public static void clearTokens() {
        try {
            Files.deleteIfExists(ACCESS_FILE);
            Files.deleteIfExists(REFRESH_FILE);
        } catch (IOException e) {
            System.err.println("Ошибка удаления токенов");
        }
    }
}