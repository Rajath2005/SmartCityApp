package com.smartcity.commands.UserMenuComands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class SearchByNameCommand implements Command {

    private static final String SEARCH_BY_NAME_QUERY =
            "SELECT * FROM places WHERE LOWER(name) LIKE LOWER(?)";

    private final Scanner scanner;

    public SearchByNameCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() {
        System.out.print("\nEnter place name to search: ");
        String searchName = scanner.nextLine();

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement statement =
                         connection.prepareStatement(SEARCH_BY_NAME_QUERY)) {
                statement.setString(1, "%" + searchName + "%");
                try (ResultSet resultSet = statement.executeQuery()) {
                    System.out.println(
                            "\n🔍 Search Results for Name: " + searchName);
                    System.out.println("-".repeat(50));
                    SmartCityApp.placeResultPrintout(resultSet);
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to search places by name.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }
}
