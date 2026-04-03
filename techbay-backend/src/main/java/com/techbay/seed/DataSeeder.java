package com.techbay.seed;

import com.techbay.model.Category;
import com.techbay.model.Product;
import com.techbay.model.User;
import com.techbay.repository.CategoryRepository;
import com.techbay.repository.ProductRepository;
import com.techbay.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Component
@Order(1)
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final Random random = new Random(42);

    public DataSeeder(CategoryRepository categoryRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            System.out.println(">>> Database already seeded. Skipping...");
            return;
        }
        System.out.println(">>> Seeding TechBay database...");
        seedUsers();
        List<Category> categories = seedCategories();
        seedProducts(categories);
        System.out.println(">>> Seeding complete! Total products: " + productRepository.count());
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;
        userRepository.save(new User("admin", "admin@techbay.com", "admin123", User.UserRole.ADMIN));
        userRepository.save(new User("user", "user@techbay.com", "user123", User.UserRole.CUSTOMER));
        userRepository.save(new User("demo", "demo@techbay.com", "demo123", User.UserRole.CUSTOMER));
        System.out.println(">>> Users seeded.");
    }

    private List<Category> seedCategories() {
        if (categoryRepository.count() > 0) return categoryRepository.findAll();
        String[][] cats = {
            {"Smartphones", "smartphones", "smartphone"},
            {"Laptops", "laptops", "laptop"},
            {"Headphones", "headphones", "headphone"},
            {"Cameras", "cameras", "camera"},
            {"Smartwatches", "smartwatches", "watch"},
            {"Tablets", "tablets", "tablet"},
            {"Gaming", "gaming", "gamepad"},
            {"Speakers", "speakers", "speaker"},
            {"Drones", "drones", "drone"},
            {"Smart Home", "smart-home", "home"},
            {"Accessories", "accessories", "cable"},
            {"Monitors", "monitors", "monitor"},
            {"Networking", "networking", "wifi"},
            {"Storage", "storage", "database"},
            {"Wearables", "wearables", "fitness"}
        };
        List<Category> saved = new ArrayList<>();
        for (String[] c : cats) {
            saved.add(categoryRepository.save(new Category(c[0], c[1], c[2])));
        }
        System.out.println(">>> Categories seeded: " + saved.size());
        return saved;
    }

    private void seedProducts(List<Category> categories) {
        String[] brands = {"Nova", "Quantum", "Nexus", "Zenith", "Apex", "Eclipse", "Stellar", "Volt", "Aura", "Titan", "Pulse", "Cipher", "Omega", "Prism", "Vertex", "Hyper", "Flux", "Ion", "Neon", "Vortex"};
        String[] mods = {"Pro", "Max", "Ultra", "Plus", "SE", "Lite", "Air", "Elite", "X", "Z", "Neo", "Prime", "Core", "Edge", "One"};
        Map<String, String[]> typeNames = new HashMap<>();
        typeNames.put("smartphones", new String[]{"Phone", "Mobile", "Handset", "Smart X", "Communicator"});
        typeNames.put("laptops", new String[]{"Book", "Notebook", "Station", "Laptop Pro", "Ultrabook"});
        typeNames.put("headphones", new String[]{"Buds", "Pods", "Over-Ear", "Studio", "ANC Headset"});
        typeNames.put("cameras", new String[]{"Cam", "Shooter", "Lens Kit", "DSLR", "Mirrorless"});
        typeNames.put("smartwatches", new String[]{"Watch", "Band", "Timepiece", "SmartBand", "Chrono"});
        typeNames.put("tablets", new String[]{"Tab", "Pad", "Slate", "Canvas", "Surface"});
        typeNames.put("gaming", new String[]{"Controller", "Console", "GamePad", "Arcade", "Rig"});
        typeNames.put("speakers", new String[]{"Speaker", "Soundbar", "Boom", "Bass Station", "Echo"});
        typeNames.put("drones", new String[]{"Drone", "Flyer", "Copter", "Aerial", "Scout"});
        typeNames.put("smart-home", new String[]{"Hub", "Sensor", "Bulb Kit", "Thermostat", "Lock"});
        typeNames.put("accessories", new String[]{"Cable Pack", "Charger", "Stand", "Case", "Adapter"});
        typeNames.put("monitors", new String[]{"Display", "Screen", "Monitor", "Panel", "View"});
        typeNames.put("networking", new String[]{"Router", "Mesh Kit", "Extender", "Switch", "AP"});
        typeNames.put("storage", new String[]{"SSD", "HDD", "Drive", "Flash", "NAS"});
        typeNames.put("wearables", new String[]{"Tracker", "Ring", "Clip", "Strap", "Band"});

        Map<String, double[]> priceRanges = new HashMap<>();
        priceRanges.put("smartphones", new double[]{199, 1499});
        priceRanges.put("laptops", new double[]{499, 2999});
        priceRanges.put("headphones", new double[]{29, 549});
        priceRanges.put("cameras", new double[]{299, 2499});
        priceRanges.put("smartwatches", new double[]{99, 799});
        priceRanges.put("tablets", new double[]{199, 1299});
        priceRanges.put("gaming", new double[]{29, 599});
        priceRanges.put("speakers", new double[]{39, 499});
        priceRanges.put("drones", new double[]{99, 1999});
        priceRanges.put("smart-home", new double[]{19, 399});
        priceRanges.put("accessories", new double[]{9, 149});
        priceRanges.put("monitors", new double[]{149, 1999});
        priceRanges.put("networking", new double[]{29, 499});
        priceRanges.put("storage", new double[]{29, 399});
        priceRanges.put("wearables", new double[]{49, 349});

        String[] unsplashUrls = {
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80", // smartphones
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80", // laptops
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80", // headphones
            "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80", // cameras
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80", // smartwatches
            "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80", // tablets
            "https://images.unsplash.com/photo-1605901309584-818e25960b8f?w=800&q=80", // gaming
            "https://images.unsplash.com/photo-1608041004123-aa7f96bbf0f3?w=800&q=80", // speakers
            "https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?w=800&q=80", // drones
            "https://images.unsplash.com/photo-1558002038-1055907df827?w=800&q=80", // smart home
            "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80", // accessories
            "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80", // monitors
            "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80", // networking
            "https://images.unsplash.com/photo-1597848212624-a19eb35e265c?w=800&q=80", // storage
            "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b9?w=800&q=80"  // wearables
        };

        int[] countsPerCategory = {50, 50, 45, 45, 40, 40, 45, 40, 35, 40, 40, 40, 35, 30, 25};
        int globalId = 1;

        for (int i = 0; i < categories.size(); i++) {
            Category cat = categories.get(i);
            String slug = cat.getSlug();
            String[] types = typeNames.getOrDefault(slug, new String[]{"Device"});
            double[] range = priceRanges.getOrDefault(slug, new double[]{49, 999});
            String baseImageUrl = unsplashUrls[i];
            int count = countsPerCategory[i];

            for (int j = 0; j < count; j++) {
                String brand = brands[random.nextInt(brands.length)];
                String type = types[random.nextInt(types.length)];
                String mod = mods[random.nextInt(mods.length)];
                String name = brand + " " + type + " " + mod;

                double priceInUsd = range[0] + (range[1] - range[0]) * random.nextDouble();
                double priceInInr = priceInUsd * 83.5;
                priceInInr = Math.round(priceInInr); // Round to nearest solid Rupee

                double ratingVal = 3.0 + random.nextDouble() * 2.0;

                // Cache busting parameter added safely to Unsplash
                String imageUrl = baseImageUrl + "&sig=" + globalId;

                Product p = new Product();
                p.setName(name);
                p.setDescription(generateDescription(cat.getName(), name, priceInInr));
                p.setPrice(BigDecimal.valueOf(priceInInr));
                p.setImageUrl(imageUrl);
                p.setCategory(cat);
                p.setStockQuantity(random.nextInt(46) + 5); // 5 to 50 stock as requested
                p.setRating(BigDecimal.valueOf(ratingVal).setScale(1, RoundingMode.HALF_UP));
                productRepository.save(p);
                globalId++;
            }
            System.out.println(">>> Seeded " + count + " products for: " + cat.getName());
        }
    }

    private String generateDescription(String category, String name, double price) {
        String[] templates = {
            "Experience the future with the %s. This premium %s device combines cutting-edge technology with sleek design, delivering unmatched performance for everyday use.",
            "Introducing the %s — engineered for those who demand excellence. Part of our %s collection, it features advanced specs and a stunning build quality.",
            "The %s redefines what's possible in %s. With its innovative features and robust construction, it's the ideal companion for tech enthusiasts.",
            "Discover the %s, a standout in our %s lineup. Featuring state-of-the-art components and an elegant aesthetic that turns heads.",
            "Meet the %s — where innovation meets style in %s. Designed for performance-oriented users who refuse to compromise."
        };
        String template = templates[random.nextInt(templates.length)];
        return String.format(template, name, category.toLowerCase());
    }
}
