/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */

package com.smartcity.commands.MainMenuCommands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;


public class ViewStatsCommand implements Command {

    private final Scanner scanner;

    public ViewStatsCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() throws Exception {
        showCityStats();
    }

    private void showCityStats() {
        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection != null) {
                printStatsBox(connection);
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to load city statistics from database.");
            System.out.println("   Error message: " + e.getMessage());
        }

        // The menu clears the screen as soon as it is redrawn, so wait for the
        // user before handing control back — otherwise the box (or the error
        // message above) would flash past unread.
        System.out.print("\nPress Enter to return to the menu... ");
        scanner.nextLine();
    }

    private void printStatsBox(Connection connection) throws SQLException {
        int users = getCount(connection, "SELECT COUNT(*) FROM users");
        int places = getCount(connection, "SELECT COUNT(*) FROM places");

        System.out.println("\n╔════════════════════════════════════════════╗");
        System.out.println("║          SMART CITY LIVE STATS             ║");
        System.out.println("╠════════════════════════════════════════════╣");
        System.out.println("║  🏙️  Total Attractions: " + padRight(String.valueOf(places), 22) + "║");
        System.out.println("║  👥  Registered Users: " + padRight(String.valueOf(users), 23) + "║");
        printCategoryBreakdown(connection);
        System.out.println("║  📍  Most popular area: "
                + padRight(findMostPopularLocation(connection), 19) + "║");
        System.out.println("╚════════════════════════════════════════════╝");
    }

    private int getCount(Connection connection, String query) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(query);
                ResultSet resultSet = statement.executeQuery()) {
            return resultSet.next() ? resultSet.getInt(1) : 0;
        }
    }

    private void printCategoryBreakdown(Connection connection) throws SQLException {
        String query =
                "SELECT category, COUNT(*) AS cnt FROM places "
                        + "GROUP BY category ORDER BY cnt DESC, category ASC";
        boolean hasCategories = false;

        try (PreparedStatement statement = connection.prepareStatement(query);
                ResultSet resultSet = statement.executeQuery()) {
            while (resultSet.next()) {
                hasCategories = true;
                String category = resultSet.getString("category");
                int count = resultSet.getInt("cnt");
                String line = category + ": " + count;
                System.out.println("║  🏷️  " + padRight(line, 38) + "║");
            }
        }

        if (!hasCategories) {
            System.out.println("║  🏷️  Categories: None yet" + " ".repeat(17) + "║");
        }
    }

    private String findMostPopularLocation(Connection connection)
            throws SQLException {
        String query =
                "SELECT location, COUNT(*) AS cnt FROM places "
                        + "GROUP BY location ORDER BY cnt DESC LIMIT 1";
        try (PreparedStatement statement = connection.prepareStatement(query);
                ResultSet resultSet = statement.executeQuery()) {
            return resultSet.next() ? resultSet.getString("location") : "N/A";
        }
    }

    private String padRight(String value, int width) {
        if (value == null) {
            value = "";
        }
        if (value.length() >= width) {
            return value.substring(0, width);
        }
        return value + " ".repeat(width - value.length());
    }
}
