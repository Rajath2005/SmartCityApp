package com.smartcity.commands.AdminMenuCommands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class AddPlaceCommand implements Command {

    private static final String INSERT_PLACE_QUERY =
            "INSERT INTO places (name, category, location, description, latitude, longitude) "
                    + "VALUES (?, ?, ?, ?, ?, ?)";

    private final Scanner scanner;

    public AddPlaceCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() {
        System.out.println("\n--- Add Place ---");
        System.out.print("Enter place name: ");
        String name = scanner.nextLine();
        System.out.print("Enter category: ");
        String category = scanner.nextLine();
        System.out.print("Enter location: ");
        String location = scanner.nextLine();
        System.out.print("Enter description: ");
        String description = scanner.nextLine();

        double latitude;
        double longitude;
        try {
            System.out.print("Enter latitude: ");
            latitude = Double.parseDouble(scanner.nextLine().trim());
            System.out.print("Enter longitude: ");
            longitude = Double.parseDouble(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("❌ Error: Latitude and longitude must be numbers.");
            return;
        }

        if (!SmartCityApp.isValidPlaceName(name)
                || !SmartCityApp.isValidCategory(category)
                || !SmartCityApp.isValidLocation(location)) {
            System.out.println("❌ Error: Place name, category, and location are required.");
            return;
        }

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement pstmt =
                         connection.prepareStatement(INSERT_PLACE_QUERY)) {
                pstmt.setString(1, name.trim());
                pstmt.setString(2, category.trim());
                pstmt.setString(3, location.trim());
                pstmt.setString(4, description.trim());
                pstmt.setDouble(5, latitude);
                pstmt.setDouble(6, longitude);

                if (pstmt.executeUpdate() > 0) {
                    System.out.println("✅ Success! Place added successfully.");
                } else {
                    System.out.println("❌ Error: Failed to add place.");
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to add place.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }
}