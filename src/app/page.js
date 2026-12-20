
import {
  Utensils,
  ShoppingBag,
  CalendarDays,
  ChefHat,
  ArrowRight,
  Star
} from "lucide-react";

const features = [
  {
    icon: ShoppingBag,
    title: "Online Ordering",
    description: "Explore delicious meals and order your favourites."
  },
  {
    icon: CalendarDays,
    title: "Table Reservation",
    description: "Reserve your table for a wonderful dining experience."
  },
  {
    icon: ChefHat,
    title: "Kitchen Management",
    description: "Track orders and manage kitchen operations."
  }
];

const foods = [
  {
    name: "Classic Burger",
    category: "Fast Food",
    price: 149,
    emoji: "🍔"
  },
  {
    name: "Margherita Pizza",
    category: "Pizza",
    price: 249,
    emoji: "🍕"
  },
  {
    name: "Creamy Pasta",
    category: "Italian",
    price: 199,
    emoji: "🍝"
  },
  {
    name: "Chocolate Dessert",
    category: "Desserts",
    price: 129,
    emoji: "🍰"
  }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fffaf3] text-[#29251f]">

      <nav className="flex items-center justify-between px-6 md:px-16 py-5 bg-white shadow-sm">
        <div className="flex items-center gap-2 text-2xl font-bold text-orange-600">
          <Utensils />
          DineDesk
        </div>

        <div className="hidden md:flex gap-8 font-medium">
          <a href="/">Home</a>
          <a href="#menu">Menu</a>
          <a href="#features">Services</a>
          <a href="/reservation">Reservation</a>
        </div>

        <div className="flex gap-3">
          <a href="/login" className="px-4 py-2 font-semibold">
            Login
          </a>
          <a
            href="/register"
            className="rounded-lg bg-orange-600 px-5 py-2 text-white"
          >
            Sign Up
          </a>
        </div>
      </nav>

      <section className="grid items-center gap-10 px-6 py-20 md:grid-cols-2 md:px-16">
        <div>
          <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
            Delicious food, delivered with love
          </span>

          <h1 className="mt-7 text-5xl font-extrabold leading-tight md:text-6xl">
            Good Food.
            <span className="block text-orange-600">
              Great Moments.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-lg text-gray-600">
            Discover delicious meals, order online and
            reserve your favourite table with DineDesk.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#menu"
              className="flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-4 font-semibold text-white"
            >
              Explore Menu <ArrowRight size={18} />
            </a>

            <a
              href="/reservation"
              className="rounded-xl border border-orange-600 px-6 py-4 font-semibold text-orange-700"
            >
              Book a Table
            </a>
          </div>

          <div className="mt-8 flex items-center gap-2 text-sm text-gray-500">
            <Star className="fill-yellow-400 text-yellow-400" />
            Fresh food • Easy ordering • Great experience
          </div>
        </div>

        <div className="flex min-h-80 items-center justify-center rounded-3xl bg-orange-100 text-9xl">
          🍕
        </div>
      </section>

      <section id="features" className="px-6 py-16 md:px-16">
        <h2 className="text-center text-3xl font-bold">
          Everything You Need
        </h2>

        <p className="mt-3 text-center text-gray-500">
          One platform for your complete restaurant experience.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl bg-white p-8 shadow-sm"
              >
                <Icon size={35} className="text-orange-600" />
                <h3 className="mt-5 text-xl font-bold">
                  {feature.title}
                </h3>
                <p className="mt-3 text-gray-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="menu" className="px-6 py-16 md:px-16">
        <h2 className="text-center text-3xl font-bold">
          Popular Dishes
        </h2>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {foods.map((food) => (
            <div
              key={food.name}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <div className="flex h-36 items-center justify-center rounded-xl bg-orange-50 text-7xl">
                {food.emoji}
              </div>

              <p className="mt-5 text-sm text-orange-600">
                {food.category}
              </p>

              <h3 className="mt-2 text-xl font-bold">
                {food.name}
              </h3>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold">₹{food.price}</span>
                <button className="rounded-lg bg-orange-600 px-4 py-2 text-white">
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-[#29251f] px-6 py-10 text-center text-white">
        <h2 className="text-2xl font-bold">DineDesk</h2>
        <p className="mt-3 text-gray-300">
          Your food. Your table. Your experience.
        </p>
        <p className="mt-5 text-sm text-gray-400">
          © 2026 DineDesk. All Rights Reserved.
        </p>
      </footer>

    </main>
  );
}
