"use client";
import { api } from "@/lib/api";
import { use, useEffect, useState } from "react";
import { ArrowLeft, Calendar, Scale, Palette, Ruler, Syringe, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GeneralError } from "@/components/server/";
import { calculateAge, getPetPhotoUrl, capitalize, speciesEmojis, formatDate, statusColors } from "@/lib/utils";
import { PrimaryButton } from "@/components/server/primary-button";

export default function ShowPet({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [pet, setPet] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPet = async () => {
            try {
                setLoading(true);
                const petData = await api.get(`pets/${id}`);
                setPet(petData);
            } catch (error: any) {
                console.error('Error al obtener la mascota:', error);
                setError(error.message || 'Error al cargar la mascota');
            } finally {
                setLoading(false);
            }
        };

        fetchPet();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">🐾</div>
                    <p className="text-xl text-gray-700">Cargando mascota...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <GeneralError message={error} />
                    <Link 
                        href="/"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Volver al inicio
                    </Link>
                </div>
            </div>
        );
    }

    if (!pet) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">😿</div>
                    <p className="text-xl text-gray-700">Mascota no encontrada</p>
                    <Link 
                        href="/"
                        className="inline-flex items-center gap-2 px-6 py-3 mt-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Volver al inicio
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex flex-col items-center md:flex-row md:items-center gap-3">
                            <Image
                                src="/img/doguito.svg"
                                alt="Logo"
                                width={40}
                                height={40}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                    🐾 Guardería de Mascotas
                                </h1>
                                <p className="text-gray-600 mt-1">Cuidando a tus mejores amigos</p>
                            </div>
                        </div>
                        <Link 
                            href="/"
                        >
                            <PrimaryButton>
                                <ArrowLeft className="w-5 h-5" />
                            <span>Volver al Inicio</span>
                            </PrimaryButton>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white p-4 shadow-sm border border-gray-200 sm:rounded-lg sm:p-8">
                    <div className="flex flex-col lg:flex-row gap-8 mb-8">
                        <div className="lg:w-1/3">
                            <div className="relative aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-lg">
                                <img
                                    src={getPetPhotoUrl(pet.photo_path)}
                                    alt={pet.name}
                                    className="object-fit-cover w-full h-full"
                                    onError={(e) => {
                                        e.currentTarget.src = '/img/default-pet.jpg';
                                    }}
                                />
                            </div>
                        </div>

                        <div className="lg:w-2/3">
                            <div className="flex flex-col h-full justify-between">
                                <div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <h1 className="text-4xl font-bold text-gray-900">
                                            {pet.name}
                                        </h1>
                                        <span className="text-4xl">
                                            {speciesEmojis[pet.species] || '🐾'}
                                        </span>
                                    </div>
                                    
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[pet.status] || 'bg-gray-100 text-gray-800'}`}>
                                            {pet.status === 'active' ? 'Activo' : capitalize(pet.status)}
                                        </span>
                                        <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                                            {capitalize(pet.species)}
                                        </span>
                                        {pet.sterilized && (
                                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                                Esterilizado
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-lg text-gray-600 mb-6">
                                        {pet.breed && `Raza ${pet.breed}`} 
                                        {pet.color && ` • Color ${pet.color}`}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                                        <p className="text-sm text-gray-600">Sexo</p>
                                        <p className="font-semibold text-gray-900">
                                            {pet.sex === 'male' ? 'Macho' : pet.sex === 'female' ? 'Hembra' : 'Desconocido'}
                                        </p>
                                    </div>
                                    <div className="text-center p-4 bg-green-50 rounded-lg">
                                        <Ruler className="w-6 h-6 text-green-600 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Tamaño</p>
                                        <p className="font-semibold text-gray-900">
                                            {pet.size === 'toy' ? 'Muy pequeño' : 
                                             pet.size === 'small' ? 'Pequeño' :
                                             pet.size === 'medium' ? 'Mediano' :
                                             pet.size === 'large' ? 'Grande' :
                                             pet.size === 'giant' ? 'Muy grande' : 'No especificado'}
                                        </p>
                                    </div>
                                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                                        <Scale className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Peso</p>
                                        <p className="font-semibold text-gray-900">
                                            {pet.weight_kg ? `${pet.weight_kg} kg` : 'No especificado'}
                                        </p>
                                    </div>
                                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                                        <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Edad</p>
                                        <p className="font-semibold text-gray-900">
                                            {pet.birth_date ? calculateAge(pet.birth_date) : 'No especificada'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-gray-50 p-6 rounded-xl">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Heart className="w-5 h-5 text-red-500" />
                                Información Básica
                            </h2>
                            <div className="space-y-4">
                                <InfoItem label="Especie" value={capitalize(pet.species)} />
                                <InfoItem label="Raza" value={pet.breed || 'No especificada'} />
                                <InfoItem label="Color" value={pet.color || 'No especificado'} />
                                <InfoItem label="Sexo" value={pet.sex === 'male' ? 'Macho' : pet.sex === 'female' ? 'Hembra' : 'Desconocido'} />
                                <InfoItem label="Tamaño" value={
                                    pet.size === 'toy' ? 'Muy pequeño' : 
                                    pet.size === 'small' ? 'Pequeño' :
                                    pet.size === 'medium' ? 'Mediano' :
                                    pet.size === 'large' ? 'Grande' :
                                    pet.size === 'giant' ? 'Muy grande' : 'No especificado'
                                } />
                                <InfoItem label="Esterilizado" value={pet.sterilized ? 'Sí' : 'No'} />
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-gray-50 p-6 rounded-xl">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Syringe className="w-5 h-5 text-blue-500" />
                                    Información Médica
                                </h2>
                                <div className="space-y-4">
                                    <InfoItem label="Estado de salud" value={capitalize(pet.status)} />
                                    <InfoItem label="Peso" value={pet.weight_kg ? `${pet.weight_kg} kg` : 'No especificado'} />
                                    <InfoItem label="Última visita" value={pet.last_visit_at ? formatDate(pet.last_visit_at) : 'No registrada'} />
                                </div>
                            </div>

                            <div className="bg-gray-50 p-6 rounded-xl">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-green-500" />
                                    Fechas Importantes
                                </h2>
                                <div className="space-y-4">
                                    <InfoItem label="Fecha de nacimiento" value={formatDate(pet.birth_date)} />
                                    <InfoItem label="Fecha de ingreso" value={formatDate(pet.admission_date)} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {pet.owner && (
                        <div className="mt-8 bg-gray-50 p-6 rounded-xl">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                Información del Dueño
                            </h2>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-blue-600 font-semibold">
                                        {pet.owner.name?.charAt(0) || 'U'}
                                    </span>
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">{pet.owner.name}</p>
                                    <p className="text-gray-600">{pet.owner.email}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

function InfoItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
            <span className="text-gray-600 font-medium">{label}</span>
            <span className="text-gray-900 font-semibold">{value}</span>
        </div>
    );
}
