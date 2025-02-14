import { View, Text, Image } from "react-native";
import React from "react";
import PetSubInfoCard from "./PetSubInfoCard";

export default function PetSubInfo({ pet }) {
  return (
    <View
      style={{
        padding: 20,
      }}
    >
      <View
        style={{
          display: "flex",
          flexDirection: "row",
        }}
      >
        <PetSubInfoCard
          icon={require("./../../assets/images/calendar1.png")}
          title={"Age"}
          value={pet?.age + " Years"}
        ></PetSubInfoCard>
        <PetSubInfoCard
          icon={require("./../../assets/images/bone1.png")}
          title={"Breed"}
          value={pet?.breed}
        ></PetSubInfoCard>
      </View>
      <View
        style={{
          display: "flex",
          flexDirection: "row",
        }}
      >
        <PetSubInfoCard
          icon={require("./../../assets/images/sex1.png")}
          title={"Sex"}
          value={pet?.sex}
        ></PetSubInfoCard>
        <PetSubInfoCard
          icon={require("./../../assets/images/weight1.png")}
          title={"Weight"}
          value={pet?.weight + " Kg"}
        ></PetSubInfoCard>
      </View>
    </View>
  );
}
