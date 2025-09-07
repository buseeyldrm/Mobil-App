import Feather from '@expo/vector-icons/Feather';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';

const menuData = [
    {
        key: 'ana-sayfa',
        label: 'Ana Sayfa',
        icon: (color) => <Ionicons name="home" size={24} color={color} />,
    },
    {
        key: 'dashboard',
        label: 'Dashboard',
        icon: (color) => <Ionicons name="stats-chart" size={24} color={color} />,
    },
    {
        key: 'profile',
        label: 'Profil',
        icon: (color) => <Ionicons name="person" size={24} color={color} />,
    },
    {
        key: 'projects',
        label: 'Projelerim',
        icon: (color) => <Entypo name="folder" size={24} color={color} />,
    },
    {
        key: 'sertifikalarım',
        label: 'Sertifikalarım',
        icon: (color) => <MaterialCommunityIcons name="certificate-outline" size={24} color={color} />
    },
    {
        key: 'gezilen-yerler',
        label: 'Gezilen Yerler',
        icon: (color) => <MaterialIcons name="location-pin" size={24} color={color} />
    },
    {
        key: 'takvim',
        label: 'Takvim',
        icon: (color) => <AntDesign name="calendar" size={24} color={color} />
    },
    {
        key: 'todo',
        label: 'To Do List',
        icon: (color) => <FontAwesome name="check-square-o" size={24} color={color} />
    },
    {
        key: 'ayarlar',
        label: 'Ayarlar',
        icon: (color) => <Ionicons name="settings" size={24} color={color} />
    }
];

export default menuData; 