import CollectionTable from "../components/CollectionTable";
import {
  useCreateVLCC,
  useDeleteVLCC,
  useGetAllVLCC,
  useUpdateVLCC,
} from "../hooks/useQueries";

interface VLCCCollectionsProps {
  searchQuery: string;
}

export default function VLCCCollections({ searchQuery }: VLCCCollectionsProps) {
  const { data: records = [], isLoading } = useGetAllVLCC();
  const createMutation = useCreateVLCC();
  const updateMutation = useUpdateVLCC();
  const deleteMutation = useDeleteVLCC();

  return (
    <CollectionTable
      type="VLCC"
      searchQuery={searchQuery}
      records={records}
      isLoading={isLoading}
      createMutation={createMutation}
      updateMutation={updateMutation}
      deleteMutation={deleteMutation}
    />
  );
}
