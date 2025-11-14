// src/navigation/index.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PostsListScreen from '../screens/PostsListScreen';
import PostScreen from '../screens/PostScreen';
import UserScreen from '../screens/UserScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Posts">
        <Stack.Screen name="Posts" component={PostsListScreen} />
        <Stack.Screen name="Post" component={PostScreen} options={({ route }) => ({ title: route.params?.username || 'Post' })} />
        <Stack.Screen name="User" component={UserScreen} options={({ route }) => ({ title: route.params?.username || 'User' })}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}