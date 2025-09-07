import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal, Linking } from 'react-native';
import Header from './Header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';

function ProjectsScreen({ navigation, isDarkMode, profileImage }) {
    const [projects, setProjects] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const [newProject, setNewProject] = useState({
        title: '',
        description: '',
        technology: '',
        githubLink: '',
        liveLink: '',
        category: 'mobile', // mobile, web, other
        imageUrl: ''
    });

    const styles = getDynamicStyles(isDarkMode);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                const projectsQuery = query(
                    collection(db, 'projects'),
                    where('userId', '==', currentUser.uid)
                );
                const querySnapshot = await getDocs(projectsQuery);
                const projectsList = [];
                querySnapshot.forEach((doc) => {
                    projectsList.push({ id: doc.id, ...doc.data() });
                });
                setProjects(projectsList);
            }
        } catch (error) {
            console.error('Projeler yüklenemedi:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const saveProject = async () => {
        if (!newProject.title.trim() || !newProject.description.trim()) {
            Alert.alert('Hata', 'Proje adı ve açıklaması zorunludur.');
            return;
        }

        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                const projectData = {
                    ...newProject,
                    userId: currentUser.uid,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                if (editingProject) {
                    // Güncelleme
                    await updateDoc(doc(db, 'projects', editingProject.id), projectData);
                    Alert.alert('Başarılı', 'Proje güncellendi!');
                } else {
                    // Yeni proje ekleme
                    await addDoc(collection(db, 'projects'), projectData);
                    Alert.alert('Başarılı', 'Proje eklendi!');
                }

                setShowAddModal(false);
                setEditingProject(null);
                resetForm();
                loadProjects();
            }
        } catch (error) {
            console.error('Proje kaydedilemedi:', error);
            Alert.alert('Hata', 'Proje kaydedilirken bir hata oluştu.');
        }
    };

    const deleteProject = (projectId) => {
        Alert.alert(
            'Projeyi Sil',
            'Bu projeyi silmek istediğinizden emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Sil',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteDoc(doc(db, 'projects', projectId));
                            Alert.alert('Başarılı', 'Proje silindi!');
                            loadProjects();
                        } catch (error) {
                            console.error('Proje silinemedi:', error);
                            Alert.alert('Hata', 'Proje silinirken bir hata oluştu.');
                        }
                    }
                }
            ]
        );
    };

    const editProject = (project) => {
        setEditingProject(project);
        setNewProject(project);
        setShowAddModal(true);
    };

    const resetForm = () => {
        setNewProject({
            title: '',
            description: '',
            technology: '',
            githubLink: '',
            liveLink: '',
            category: 'mobile',
            imageUrl: ''
        });
    };

    const openLink = async (url) => {
        if (url) {
            const supported = await Linking.canOpenURL(url);
            if (supported) {
                await Linking.openURL(url);
            } else {
                Alert.alert('Hata', 'Bu link açılamıyor.');
            }
        }
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'mobile':
                return 'phone-portrait';
            case 'web':
                return 'globe';
            default:
                return 'code';
        }
    };

    const getCategoryName = (category) => {
        switch (category) {
            case 'mobile':
                return 'Mobil';
            case 'web':
                return 'Web';
            default:
                return 'Diğer';
        }
    };

    const ProjectCard = ({ project }) => (
        <View style={styles.projectCard}>
            <View style={styles.projectHeader}>
                <View style={styles.projectTitleContainer}>
                    <Ionicons
                        name={getCategoryIcon(project.category)}
                        size={24}
                        color="#007AFF"
                        style={styles.categoryIcon}
                    />
                    <View style={styles.projectInfo}>
                        <Text style={styles.projectTitle}>{project.title}</Text>
                        <Text style={styles.projectCategory}>{getCategoryName(project.category)}</Text>
                    </View>
                </View>
                <View style={styles.projectActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => editProject(project)}
                    >
                        <Ionicons name="create" size={20} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => deleteProject(project.id)}
                    >
                        <Ionicons name="trash" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                </View>
            </View>

            <Text style={styles.projectDescription}>{project.description}</Text>

            {project.technology && (
                <View style={styles.technologyContainer}>
                    <Text style={styles.technologyLabel}>Teknolojiler:</Text>
                    <Text style={styles.technologyText}>{project.technology}</Text>
                </View>
            )}

            <View style={styles.projectLinks}>
                {project.githubLink && (
                    <TouchableOpacity
                        style={styles.linkButton}
                        onPress={() => openLink(project.githubLink)}
                    >
                        <Ionicons name="logo-github" size={20} color="#fff" />
                        <Text style={styles.linkButtonText}>GitHub</Text>
                    </TouchableOpacity>
                )}
                {project.liveLink && (
                    <TouchableOpacity
                        style={styles.linkButton}
                        onPress={() => openLink(project.liveLink)}
                    >
                        <Ionicons name="open" size={20} color="#fff" />
                        <Text style={styles.linkButtonText}>Canlı Demo</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    if (isLoading) {
        return (
            <View style={[styles.mainContainer, styles.centerContent]}>
                <Text style={styles.loadingText}>Yükleniyor...</Text>
            </View>
        );
    }

    return (
        <View style={styles.mainContainer}>
            <Header
                navigation={navigation}
                isDarkMode={isDarkMode}
                profileImage={profileImage}
                title="Projelerim"
            />

            <ScrollView style={styles.container}>
                {/* Başlık ve Ekleme Butonu */}
                <View style={styles.headerContainer}>
                    <View>
                        <Text style={styles.pageTitle}>Projelerim</Text>
                        <Text style={styles.pageSubtitle}>
                            {projects.length} proje bulundu
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => {
                            resetForm();
                            setEditingProject(null);
                            setShowAddModal(true);
                        }}
                    >
                        <Ionicons name="add" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Projeler Listesi */}
                {projects.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="folder-open" size={64} color={isDarkMode ? '#666' : '#ccc'} />
                        <Text style={styles.emptyTitle}>Henüz proje eklenmemiş</Text>
                        <Text style={styles.emptySubtitle}>
                            İlk projenizi eklemek için + butonuna tıklayın
                        </Text>
                    </View>
                ) : (
                    <View style={styles.projectsList}>
                        {projects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Proje Ekleme/Düzenleme Modal */}
            <Modal visible={showAddModal} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingProject ? 'Projeyi Düzenle' : 'Yeni Proje Ekle'}
                            </Text>
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => {
                                    setShowAddModal(false);
                                    setEditingProject(null);
                                    resetForm();
                                }}
                            >
                                <Ionicons name="close" size={24} color={isDarkMode ? '#fff' : '#000'} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Proje Adı *</Text>
                                <TextInput
                                    style={styles.input}
                                    value={newProject.title}
                                    onChangeText={(text) => setNewProject({ ...newProject, title: text })}
                                    placeholder="Proje adını girin"
                                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Kategori</Text>
                                <View style={styles.categoryButtons}>
                                    {['mobile', 'web', 'other'].map((category) => (
                                        <TouchableOpacity
                                            key={category}
                                            style={[
                                                styles.categoryButton,
                                                newProject.category === category && styles.categoryButtonActive
                                            ]}
                                            onPress={() => setNewProject({ ...newProject, category })}
                                        >
                                            <Ionicons
                                                name={getCategoryIcon(category)}
                                                size={16}
                                                color={newProject.category === category ? '#fff' : '#007AFF'}
                                            />
                                            <Text style={[
                                                styles.categoryButtonText,
                                                newProject.category === category && styles.categoryButtonTextActive
                                            ]}>
                                                {getCategoryName(category)}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Açıklama *</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    value={newProject.description}
                                    onChangeText={(text) => setNewProject({ ...newProject, description: text })}
                                    placeholder="Proje açıklamasını girin"
                                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                                    multiline={true}
                                    numberOfLines={4}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Teknolojiler</Text>
                                <TextInput
                                    style={styles.input}
                                    value={newProject.technology}
                                    onChangeText={(text) => setNewProject({ ...newProject, technology: text })}
                                    placeholder="React Native, Flutter, vs."
                                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>GitHub Linki</Text>
                                <TextInput
                                    style={styles.input}
                                    value={newProject.githubLink}
                                    onChangeText={(text) => setNewProject({ ...newProject, githubLink: text })}
                                    placeholder="https://github.com/username/project"
                                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                                    keyboardType="url"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Canlı Demo Linki</Text>
                                <TextInput
                                    style={styles.input}
                                    value={newProject.liveLink}
                                    onChangeText={(text) => setNewProject({ ...newProject, liveLink: text })}
                                    placeholder="https://project-demo.com"
                                    placeholderTextColor={isDarkMode ? '#ccc' : '#666'}
                                    keyboardType="url"
                                />
                            </View>
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={styles.cancelModalButton}
                                onPress={() => {
                                    setShowAddModal(false);
                                    setEditingProject(null);
                                    resetForm();
                                }}
                            >
                                <Text style={styles.cancelModalButtonText}>İptal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveModalButton} onPress={saveProject}>
                                <Text style={styles.saveModalButtonText}>
                                    {editingProject ? 'Güncelle' : 'Ekle'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const getDynamicStyles = (isDarkMode) => {
    return StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: isDarkMode ? '#111' : '#fff',
        },
        centerContent: {
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingText: {
            fontSize: 16,
            color: isDarkMode ? '#fff' : '#000',
        },
        container: {
            flex: 1,
            padding: 16,
        },
        headerContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
        },
        pageTitle: {
            fontSize: 28,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
        },
        pageSubtitle: {
            fontSize: 16,
            color: isDarkMode ? '#ccc' : '#666',
            marginTop: 4,
        },
        addButton: {
            backgroundColor: '#007AFF',
            width: 48,
            height: 48,
            borderRadius: 24,
            justifyContent: 'center',
            alignItems: 'center',
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 60,
        },
        emptyTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
            marginTop: 16,
        },
        emptySubtitle: {
            fontSize: 16,
            color: isDarkMode ? '#ccc' : '#666',
            textAlign: 'center',
            marginTop: 8,
            paddingHorizontal: 32,
        },
        projectsList: {
            gap: 16,
        },
        projectCard: {
            backgroundColor: isDarkMode ? '#222' : '#f8f9fa',
            borderRadius: 12,
            padding: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        projectHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 12,
        },
        projectTitleContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        categoryIcon: {
            marginRight: 12,
        },
        projectInfo: {
            flex: 1,
        },
        projectTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
            marginBottom: 4,
        },
        projectCategory: {
            fontSize: 14,
            color: isDarkMode ? '#ccc' : '#666',
        },
        projectActions: {
            flexDirection: 'row',
            gap: 8,
        },
        actionButton: {
            padding: 8,
        },
        projectDescription: {
            fontSize: 16,
            color: isDarkMode ? '#ccc' : '#333',
            lineHeight: 22,
            marginBottom: 12,
        },
        technologyContainer: {
            marginBottom: 12,
        },
        technologyLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: isDarkMode ? '#fff' : '#000',
            marginBottom: 4,
        },
        technologyText: {
            fontSize: 14,
            color: isDarkMode ? '#ccc' : '#666',
        },
        projectLinks: {
            flexDirection: 'row',
            gap: 12,
        },
        linkButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#007AFF',
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 6,
        },
        linkButtonText: {
            color: '#fff',
            fontSize: 14,
            fontWeight: '600',
            marginLeft: 6,
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContent: {
            backgroundColor: isDarkMode ? '#222' : '#fff',
            borderRadius: 16,
            width: '90%',
            maxHeight: '80%',
        },
        modalHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 20,
            borderBottomWidth: 1,
            borderBottomColor: isDarkMode ? '#333' : '#eee',
        },
        modalTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            color: isDarkMode ? '#fff' : '#000',
        },
        closeButton: {
            padding: 4,
        },
        modalBody: {
            padding: 20,
        },
        inputGroup: {
            marginBottom: 20,
        },
        inputLabel: {
            fontSize: 16,
            fontWeight: '600',
            color: isDarkMode ? '#fff' : '#000',
            marginBottom: 8,
        },
        input: {
            borderWidth: 1,
            borderColor: isDarkMode ? '#333' : '#ddd',
            borderRadius: 8,
            padding: 12,
            fontSize: 16,
            color: isDarkMode ? '#fff' : '#000',
            backgroundColor: isDarkMode ? '#333' : '#f8f9fa',
        },
        textArea: {
            height: 100,
            textAlignVertical: 'top',
        },
        categoryButtons: {
            flexDirection: 'row',
            gap: 12,
        },
        categoryButton: {
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#007AFF',
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 12,
            backgroundColor: 'transparent',
        },
        categoryButtonActive: {
            backgroundColor: '#007AFF',
        },
        categoryButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: '#007AFF',
            marginLeft: 6,
        },
        categoryButtonTextActive: {
            color: '#fff',
        },
        modalFooter: {
            flexDirection: 'row',
            padding: 20,
            borderTopWidth: 1,
            borderTopColor: isDarkMode ? '#333' : '#eee',
            gap: 12,
        },
        cancelModalButton: {
            flex: 1,
            alignItems: 'center',
            backgroundColor: '#FF3B30',
            paddingVertical: 12,
            borderRadius: 8,
        },
        cancelModalButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
        },
        saveModalButton: {
            flex: 1,
            alignItems: 'center',
            backgroundColor: '#34C759',
            paddingVertical: 12,
            borderRadius: 8,
        },
        saveModalButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
        },
    });
};

export default ProjectsScreen;
