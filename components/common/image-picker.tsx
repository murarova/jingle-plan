import { Image } from "@/ui/image";
import { ButtonText, Button } from "@/ui/button";
import { Box } from "@/ui/box";
import * as ExpoImagePicker from "expo-image-picker";
import { ImageIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import uuid from "react-native-uuid";
import { Loader } from "./loader";
import { colors } from "@/constants/colors";
import { ImageData } from "@/types";
import { resizeImageForUpload } from "@/utils/resize-image";

interface ImagePickerProps {
  image: ImageData | null;
  setImage: (image: ImageData) => void;
  edit: boolean;
  setIsImageLoading: (isLoading: boolean) => void;
  isImageLoading: boolean;
}

export const ImagePicker: React.FC<ImagePickerProps> = ({
  image,
  setImage,
  edit,
  setIsImageLoading,
  isImageLoading,
}) => {
  const { t } = useTranslation();

  const pickImage = async () => {
    setIsImageLoading(true);

    const result = await ExpoImagePicker.launchImageLibraryAsync({
      mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
      quality: 1,
      exif: false,
    });

    if (result.canceled) {
      setIsImageLoading(false);
      return;
    }

    const asset = result.assets[0];
    const resized = await resizeImageForUpload({
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
    });

    setImage({
      id: image?.id ?? uuid.v4().toString(),
      uri: resized.uri,
      width: resized.width,
      height: resized.height,
    });
  };

  const uri = image?.uri;
  const showPreview = Boolean(uri) || isImageLoading;

  return (
    <Box>
      {showPreview && (
        <Box className="relative h-[300px] w-full overflow-hidden rounded-lg bg-ivory-badge">
          {uri ? (
            <Image
              size="full"
              source={{ uri }}
              alt={t("common.photo")}
              onLoadEnd={() => setIsImageLoading(false)}
              onError={() => setIsImageLoading(false)}
              resizeMode="contain"
            />
          ) : null}
          {isImageLoading && <Loader size="large" absolute />}
        </Box>
      )}
      {edit && !showPreview && (
        <Box
          className="h-[300px] w-full items-center justify-center rounded-lg border border-dashed border-ivory-line bg-ivory-badge"
          accessible={false}
        >
          <ImageIcon size={48} color={colors.secondaryText} />
        </Box>
      )}
      {edit && (
        <Button
          className="mt-4"
          variant="link"
          onPress={pickImage}
          isDisabled={isImageLoading}
        >
          <ButtonText>
            {uri ? t("common.pickAnother") : t("common.pickPhoto")}
          </ButtonText>
        </Button>
      )}
    </Box>
  );
};
