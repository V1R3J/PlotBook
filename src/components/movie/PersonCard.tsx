import { useColorScheme } from "nativewind";
import { UserIcon } from "phosphor-react-native";
import { Image, Text, View } from "react-native";

interface Props {
  name: string;
  role: string;
  photo: string | null;
}

// Card for an actor or director
const PersonCard = ({ name, role, photo }: Props) => {
  const { colorScheme } = useColorScheme();
  const muted = colorScheme === "dark" ? "#A1A1AA" : "#6B6B73"; // muted token

  return (
    <View className="w-36 overflow-hidden rounded-xl border border-line bg-surface dark:border-line-dark dark:bg-surface-dark">
      {photo ? (
        <Image source={{ uri: `https://image.tmdb.org/t/p/w342${photo}` }} className="h-48 w-full" />
      ) : (
        <View className="h-48 w-full items-center justify-center bg-raised dark:bg-raised-dark">
          <UserIcon size={40} color={muted} />
        </View>
      )}
      <View className="p-2">
        <Text numberOfLines={1} className="text-base font-semibold text-ink dark:text-ink-dark">
          {name}
        </Text>
        <Text numberOfLines={1} className="mt-0.5 text-sm text-muted dark:text-muted-dark">
          {role}
        </Text>
      </View>
    </View>
  );
};

export default PersonCard;