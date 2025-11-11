import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { COLORS } from '../utils/appConfig';
import Icon from 'react-native-vector-icons/MaterialIcons';

const Home = () => {
    const [isMicActive, setIsMicActive] = useState(false);

    const { user } = useSelector((state) => state.auth);

    useEffect(() => {

    }, [user]);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flexDirection: 'column', gap: 5 }}>
                    <Text style={styles.headerText}>Hello, <Text style={{ fontWeight: 'bold' }}>{user?.fullName || 'John Doe'}</Text></Text>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <Icon name="my-location" size={22} color={COLORS.primary} style={{ backgroundColor: '#eaf9f3', padding: 5, borderRadius: 50 }} />
                        <Text style={{ fontSize: 16, color: COLORS.lightText }}>Nigeria</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity>
                    <Icon name="notifications-none" size={30} color="#000" />
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Icon name="search" size={24} color="#888" style={styles.icon} />
                <TextInput
                    style={styles.input}
                    placeholder="Search users, restaurants, or rides"
                    placeholderTextColor="#888"
                />
                <TouchableOpacity onPress={() => setIsMicActive(!isMicActive)}>
                    <Icon name="mic" size={24} color={isMicActive ? COLORS.primary : '#888'} style={styles.icon} />
                </TouchableOpacity>
            </View>

            {/* Main Cards */}
            <View style={styles.cardContainer}>
                <View style={{ flexDirection: 'column', gap: 5, width: '50%' }}>
                    {/* Food Delivery Card */}
                    <TouchableOpacity style={[styles.bigCard, { backgroundColor: '#ffe6e4' }]}>
                        <Icon name="fastfood" size={30} color="#eb4335" />
                        <Text style={styles.cardTitle}>Food Delivery</Text>
                        <Text style={styles.cardSubTitle}>Your Order #12345 is on the way</Text>
                    </TouchableOpacity>

                    {/* Social Feed Card */}
                    <TouchableOpacity style={[styles.card, { backgroundColor: '#fdefe0' }]}>
                        <Icon name="wechat" size={30} color="#e78011" />
                        <Text style={styles.cardTitle}>Social Feed</Text>
                        <Text style={styles.cardSubTitle}>Alvin message you</Text>
                    </TouchableOpacity>
                </View>

                <View style={{ flexDirection: 'column', gap: 5, width: '50%' }}>
                    {/* Bitcoin Card */}
                    <TouchableOpacity style={[styles.card, { backgroundColor: '#ebe9fa' }]}>
                        <Icon name="currency-bitcoin" size={30} color="#614cff" />
                        <Text style={styles.cardTitle}>Bitcoin</Text>
                        <Text style={styles.cardSubTitle}>$135 received by ...</Text>
                    </TouchableOpacity>

                    {/* Book a Ride Card */}
                    <TouchableOpacity style={[styles.bigCard, { backgroundColor: '#eaf9f3' }]}>
                        <Icon name="directions-car" size={30} color={COLORS.primary} />
                        <Text style={styles.cardTitle}>Book a Ride</Text>
                        <Text style={styles.cardSubTitle}>Use promo code #first to get 20% off</Text>
                    </TouchableOpacity>
                </View>

            </View>

            {/* Bitcoin Wallet */}
            <View style={styles.walletContainer}>
                <View>
                    <Text style={styles.walletTitle}>Bitcoin Wallet</Text>
                    <Text style={styles.walletAmount}>$25,076.90</Text>
                    <View style={styles.walletGrowth}><Text>+6.97% </Text><Icon name="trending-up" size={20} color="#000" /></View>
                </View>
                <View style={styles.walletActions}>
                    <TouchableOpacity style={styles.walletButton}>
                        <Icon name="arrow-outward" size={20} color="#FFF" style={{ backgroundColor: COLORS.primary, padding: 5, borderRadius: 50 }} />
                        <Text>Send</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.walletButton}>
                        <Icon name="call-received" size={20} color="#FFF" style={{ backgroundColor: COLORS.primary, padding: 5, borderRadius: 50 }} />
                        <Text>Receive</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Footer */}
            {/* <View style={styles.footer} >
                <Image
                    style={styles.footerImage}
                    source={require('../assets/homeBG.png')}
                />

                <Image source={require('../assets/icecream.png')} />
                <Text>Claim your discount 30% daily now!</Text>
            </View> */}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        marginVertical: 10
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerText: {
        fontSize: 22
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f7f8f9',
        borderRadius: 10,
        padding: 10,
        marginVertical: 10,
        marginBottom: 25
    },
    input: {
        flex: 1,
        fontSize: 13,
        color: '#555',
        marginLeft: 10,
    },
    icon: {
        marginRight: 10,
    },
    cardContainer: {
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10
    },
    card: {
        backgroundColor: '#f2f2f2',
        padding: 16,
        marginBottom: 10,
        borderRadius: 8,
        height: 110,
        flexDirection: 'column',
        justifyContent: "center",
        gap: 6
    },
    bigCard: {
        backgroundColor: '#f2f2f2',
        padding: 16,
        marginBottom: 10,
        borderRadius: 8,
        height: 150,
        flexDirection: 'column',
        justifyContent: "center",
        gap: 6
    },
    cardTitle: {
        fontWeight: 'bold',
    },
    cardSubTitle: {
        fontSize: 12,
        color: COLORS.lightText
    },
    walletContainer: {
        padding: 16,
        marginBottom: 20,
        borderRadius: 15,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    walletTitle: {
        fontWeight: 'semibold',
        marginBottom: 8,
    },
    walletAmount: {
        fontSize: 32,
        fontWeight: 'semibold',
        marginBottom: 8,
    },
    walletGrowth: {
        fontSize: 16,
        color: '#000',
        marginBottom: 16,
        backgroundColor: COLORS.primary,
        borderRadius: 50,
        padding: 8,
        width: '70%',
        textAlign: 'center',
        borderWidth: 1,
        borderColor: '#000',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    walletActions: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
        gap: 20
    },
    walletButton: {
        borderRadius: 50,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginHorizontal: 5,
        width: 110,
        height: 50,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        gap: 5
    },
    footer: {
        alignItems: 'center',
        marginVertical: 10,
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        height: 200,
        position: 'relative',
        experimental_backgroundImage: require('../assets/homeBG.png')
    },
    footerImage: {
        width: '100%',
        height: '100%',
        marginBottom: 8,
        borderRadius: 15
    },
    iceCreamImage: {
        width: 100,
        height: 100
    }
});

export default Home;