"use client";

import { useState } from "react";
import { login } from "@/lib/api";

export default function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			const response = await login(email, password);
			window.location.href = "/";
		} catch (err: any) {
			setError(err.message || "Error desconocido al iniciar sesión");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
			<div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
				<h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
					Iniciar Sesión
				</h1>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Email
						</label>
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
							required
							placeholder="john@example.com"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Contraseña
						</label>
						<input
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
							required
							placeholder="••••••••"
						/>
					</div>

					{error && (
						<div className="text-red-500 text-sm text-center p-3 bg-red-50 rounded-lg">
							<strong>Error:</strong> {error}
						</div>
					)}

					<button
						type="submit"
						disabled={loading}
						className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors font-medium"
					>
						{loading ? "Iniciando sesión..." : "Iniciar Sesión"}
					</button>
				</form>
			</div>
		</div>
	);
}
