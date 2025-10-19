import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const calculateAge = (birthDate: string) => {
  const birth = new Date(birthDate);
  const today = new Date();
  const years = today.getFullYear() - birth.getFullYear();
  const months = today.getMonth() - birth.getMonth();

  if (years === 0) {
    return `${months} ${months === 1 ? "mes" : "meses"}`;
  } else if (months < 0) {
    return `${years - 1} ${years - 1 === 1 ? "año" : "años"}`;
  }
  return `${years} ${years === 1 ? "año" : "años"}`;
};

export const getPetPhotoUrl = (photoPath: string | null) => {
  if (!photoPath) {
    return '/img/doguito.svg';
  }

  if (photoPath.startsWith('http')) {
    return photoPath;
  }

  return `http://localhost:8000/storage/${photoPath}`;
};

export const formatDate = (dateString: string) => {
    if (!dateString) return 'No especificada';
    return new Date(dateString).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

export const capitalize = (text: string) => {
    return text.charAt(0).toUpperCase() + text.slice(1);
};

export const speciesEmojis: { [key: string]: string } = {
    dog: '🐕',
    cat: '🐈',
    bird: '🐦',
    reptile: '🦎',
    rodent: '🐹',
    other: '🐾'
};

export const statusColors: { [key: string]: string } = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-blue-100 text-blue-800',
    banned: 'bg-red-100 text-red-800',
};

