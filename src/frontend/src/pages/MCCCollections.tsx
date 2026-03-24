import CollectionTable from "../components/CollectionTable";
import {
  useCreateMCC,
  useDeleteMCC,
  useGetAllMCC,
  useUpdateMCC,
} from "../hooks/useQueries";

interface MCCCollectionsProps {
  searchQuery: string;
}

export default function MCCCollections({ searchQuery }: MCCCollectionsProps) {
  const { data: records = [], isLoading } = useGetAllMCC();
  const createMutation = useCreateMCC();
  const updateMutation = useUpdateMCC();
  const deleteMutation = useDeleteMCC();

  return (
    <CollectionTable
      type="MCC"
      searchQuery={searchQuery}
      records={records}
      isLoading={isLoading}
      createMutation={createMutation}
      updateMutation={updateMutation}
      deleteMutation={deleteMutation}
    />
  );
}
